/**
 * API wrapper for MathMate backend
 * Handles chat, practice generation, and answer checking
 */

const TIMEOUT_MS = 45000

const BUSY_MESSAGE = 'The tutor is busy. Wait a moment and try again.'
const GENERIC_MESSAGE = "The tutor couldn't complete that request. Please try again."

/** Unwrap nested provider error objects ({error:{message}}) to a string. */
function errorTextOf(value) {
  let cur = value
  for (let depth = 0; depth < 4 && cur && typeof cur === 'object'; depth += 1) {
    const next = cur.message ?? cur.error ?? cur.detail ?? null
    if (next === cur || next === null || next === undefined) break
    cur = next
  }
  if (typeof cur === 'string') return cur
  if (Array.isArray(cur)) return cur.map((part) => errorTextOf(part)).filter(Boolean).join(' ')
  return ''
}

export function sanitizePublicError(message, fallback = GENERIC_MESSAGE) {
  const s = errorTextOf(message).trim()
  const fb = String(fallback || GENERIC_MESSAGE)
  const dump =
    /groq|rate_limit|otpm|qwen\/|org_01|max_tokens|service tier|on_demand|tokens per minute|openai|api[_ ]?key|request too large|expected output tokens/i.test(
      s
    ) ||
    s.includes('{"error"') ||
    s.includes('"error":{') ||
    s.includes('{') && /error|message|code/i.test(s)

  if (dump || s.length > 160) {
    if (/otpm|rate_limit|429|tokens per minute|request too large/i.test(s)) {
      return BUSY_MESSAGE
    }
    return looksSafeStudentLine(fb) ? fb : GENERIC_MESSAGE
  }

  if (!s) return looksSafeStudentLine(fb) ? fb : GENERIC_MESSAGE
  return s
}

function looksSafeStudentLine(text) {
  const s = String(text || '')
  return (
    s.length > 0 &&
    s.length <= 160 &&
    !s.includes('{') &&
    !/groq|otpm|qwen\/|org_01|max_tokens|rate_limit/i.test(s)
  )
}

export async function checkHealth() {
  try {
    const response = await fetch('/health')
    if (!response.ok) return false
    const data = await response.json()
    return data.ok === true
  } catch {
    return false
  }
}

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(endpoint, body, signal) {
  const controller = signal ? null : new AbortController()
  const timeoutId = controller 
    ? setTimeout(() => controller.abort(), TIMEOUT_MS) 
    : null

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: signal || controller?.signal,
    })

    if (timeoutId) clearTimeout(timeoutId)

    const data = await response.json()

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        throw new ApiError(
          sanitizePublicError(
            data.error,
            "That request didn't go through. Check the form and try again."
          ),
          response.status
        )
      }
      throw new ApiError(
        sanitizePublicError(
          data.error,
          "I couldn't reach the tutor. Check the server is running, then try again."
        ),
        response.status
      )
    }

    return data
  } catch (error) {
    if (timeoutId) clearTimeout(timeoutId)

    if (error.name === 'AbortError') {
      throw new ApiError(
        "The request took too long. Check your connection and try again.",
        408
      )
    }

    if (error instanceof ApiError) {
      throw error
    }

    // Network error or server down
    throw new ApiError(
      "I couldn't reach the tutor. Check the server is running, then try again.",
      0
    )
  }
}

async function readChatStream(response, onDelta) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let reply = ''
  let usedNotes = false

  const consume = (block) => {
    const line = block
      .split('\n')
      .map((part) => part.replace(/^data:\s?/, ''))
      .join('')
      .trim()
    if (!line) return { done: false }
    const payload = JSON.parse(line)
    if (payload.error) {
      throw new ApiError(sanitizePublicError(payload.error, GENERIC_MESSAGE), 502)
    }
    if (payload.delta) {
      reply += payload.delta
      onDelta?.(reply)
    }
    if (payload.done) {
      if (payload.reply) reply = payload.reply
      usedNotes = Boolean(payload.meta?.usedNotes)
      return { done: true }
    }
    return { done: false }
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() ?? ''
    for (const chunk of chunks) {
      if (consume(chunk).done) {
        return { reply, usedNotes }
      }
    }
  }

  if (buffer.trim()) consume(buffer)
  return { reply, usedNotes }
}

/**
 * Send a chat message to the tutor
 */
export async function sendChat({
  sessionId,
  message,
  studentName,
  mode = 'tutor',
  notesContext,
  history,
  signal,
  onDelta,
}) {
  const body = {
    sessionId,
    message,
    studentName,
    mode,
    stream: true,
  }

  if (notesContext && notesContext.trim()) {
    body.notesContext = notesContext
  }

  if (history && history.length > 0) {
    body.history = history
    body.messages = [
      ...history,
      { role: 'user', content: message },
    ]
  }

  const controller = signal ? null : new AbortController()
  const timeoutId = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
      },
      body: JSON.stringify(body),
      signal: signal || controller?.signal,
    })

    if (timeoutId) clearTimeout(timeoutId)

    const contentType = response.headers.get('content-type') || ''

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      if (response.status >= 400 && response.status < 500) {
        throw new ApiError(
          sanitizePublicError(
            data.error,
            "That request didn't go through. Check the form and try again."
          ),
          response.status
        )
      }
      throw new ApiError(
        sanitizePublicError(
          data.error,
          "I couldn't reach the tutor. Check the server is running, then try again."
        ),
        response.status
      )
    }

    if (contentType.includes('text/event-stream')) {
      return await readChatStream(response, onDelta)
    }

    const data = await response.json()
    return {
      reply: data.reply,
      usedNotes: data.meta?.usedNotes || false,
    }
  } catch (error) {
    if (timeoutId) clearTimeout(timeoutId)

    if (error.name === 'AbortError') {
      throw new ApiError(
        'The request took too long. Check your connection and try again.',
        408
      )
    }

    if (error instanceof ApiError) {
      throw error
    }

    throw new ApiError(
      "I couldn't reach the tutor. Check the server is running, then try again.",
      0
    )
  }
}

/**
 * Generate practice questions
 */
export async function generatePractice({
  sessionId,
  topic,
  count = 3,
  notesContext,
  difficulty,
  missed,
  signal,
}) {
  const body = {
    sessionId,
    count,
  }

  if (topic) {
    body.topic = topic
  }

  if (notesContext && notesContext.trim()) {
    body.notesContext = notesContext
  }

  if (difficulty) {
    body.difficulty = difficulty
  }

  if (missed && missed.length > 0) {
    body.missed = missed
  }

  const data = await request('/api/practice/generate', body, signal)

  // Validate response structure
  if (!data.questions || !Array.isArray(data.questions)) {
    throw new ApiError(
      "Couldn't generate questions. Please try again.",
      500
    )
  }

  const questions = data.questions.filter(
    (q) => q && String(q.question || '').trim()
  )

  if (questions.length === 0) {
    throw new ApiError(
      "Couldn't generate questions. Please try again.",
      502
    )
  }

  return questions
}

/**
 * Person 3: extract PDF/TXT (or accept pasted text) on the server.
 * POST /api/notes  multipart: file, sessionId
 * Response: { text, fileName?, warning? }
 */
export async function uploadNotes({ file, sessionId, signal }) {
  if (!file) {
    throw new ApiError('Choose a PDF or text file.', 400)
  }

  const ext = file.name.split('.').pop()?.toLowerCase()
  const okType =
    ext === 'pdf' ||
    ext === 'txt' ||
    file.type === 'application/pdf' ||
    file.type === 'text/plain'
  if (!okType) {
    throw new ApiError('Please upload a PDF or TXT file.', 400)
  }

  const controller = signal ? null : new AbortController()
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), TIMEOUT_MS)
    : null

  const form = new FormData()
  form.append('file', file)
  if (sessionId) form.append('sessionId', sessionId)

  try {
    const response = await fetch('/api/notes', {
      method: 'POST',
      body: form,
      signal: signal || controller?.signal,
    })

    if (timeoutId) clearTimeout(timeoutId)

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new ApiError(
        sanitizePublicError(
          data.error,
          "Couldn't read those notes. Check the tutor server is running, then try again."
        ),
        response.status
      )
    }

    const text = String(data.text || data.notesContext || '').trim()
    if (!text) {
      throw new ApiError(
        'This file has almost no selectable text. Try a PDF with real text, or paste the notes instead.',
        502
      )
    }

    return {
      text,
      fileName: data.fileName || file.name,
      warning: data.warning || null,
    }
  } catch (error) {
    if (timeoutId) clearTimeout(timeoutId)

    if (error.name === 'AbortError') {
      throw new ApiError(
        'The request took too long. Check your connection and try again.',
        408
      )
    }

    if (error instanceof ApiError) {
      throw error
    }

    throw new ApiError(
      "Couldn't read those notes. Check the tutor server is running, then try again.",
      0
    )
  }
}

/**
 * Check a student's answer
 */
export async function checkAnswer({
  sessionId,
  questionId,
  question,
  correctAnswer,
  studentAnswer,
  signal,
}) {
  const body = {
    sessionId,
    question,
    correctAnswer,
    studentAnswer,
  }

  if (questionId) {
    body.questionId = questionId
  }

  const data = await request('/api/practice/check', body, signal)

  return {
    correct: data.correct,
    feedback: data.feedback,
  }
}

export { ApiError }
