import { generateId } from './text'
import * as storage from './storage'

export const CONVO_KEYS = {
  conversations: 'conversations',
  activeId: 'activeConversation',
  worked: 'workedItems',
}

const SKIP_CHAT_WORKED = [
  /^explain that again/i,
  /^explain that again more simply/i,
  /^i got this wrong:/i,
  /^(yes|no|ok|okay|thanks|thank you|sure|yep|nope|got it)[.!?]*$/i,
  /^give me (the next|another) hint/i,
  /^next hint/i,
  /^show me the full method/i,
  /^show full method/i,
]

const PROBLEM_HINT =
  /\b(help me|teach me|homework|walk me through|factor|solve|simplify|expand|how do i|how can i|what is|explain|please)\b/i

function looksLikeCheckAnswer(text) {
  const compact = text.replace(/\s/g, '')
  if (compact.length > 80) return false
  if (PROBLEM_HINT.test(text)) return false
  return /^[\dA-Za-z+\-*/^=()[\]{},.\s√π]+$/.test(text)
}

export function titleFromMessages(messages) {
  const first = (messages || []).find((m) => m.role === 'student' && !m.failed && m.text?.trim())
  if (!first) return 'New chat'
  const text = first.text.trim().replace(/\s+/g, ' ')
  return text.length > 48 ? `${text.slice(0, 45)}…` : text
}

export function createConversation(mode = 'tutor', extras = {}) {
  const id = generateId()
  const now = Date.now()
  return {
    id,
    sessionId: crypto.randomUUID(),
    title: 'New chat',
    mode,
    createdAt: now,
    updatedAt: now,
    messages: [],
    notesText: extras.notesText || '',
    notesName: extras.notesName || '',
  }
}

export function forkConversation(source) {
  const now = Date.now()
  const messages = (source?.messages || [])
    .filter((m) => !m.failed)
    .map((m) => ({ ...m, id: generateId() }))

  return {
    id: generateId(),
    sessionId: crypto.randomUUID(),
    title: source?.title || titleFromMessages(messages),
    mode: source?.mode || 'tutor',
    createdAt: now,
    updatedAt: now,
    messages,
    notesText: source?.notesText || '',
    notesName: source?.notesName || '',
    notesPromptDismissed: true,
    lessonTopic: source?.lessonTopic,
    forkedFrom: source?.id || null,
  }
}

export function attachLegacyNotesToConversations(list, notesText, notesName) {
  const text = String(notesText || '').trim()
  if (!text || !Array.isArray(list) || list.length === 0) return list

  const already = list.some((c) => (c.notesText || '').trim())
  if (already) return list

  const latest = [...list]
    .filter((c) => {
      const first = (c.messages || []).find((m) => m.role === 'student' && !m.failed)
      return first && /^Teach me the main ideas from /i.test(first.text || '')
    })
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]

  if (!latest) return list
  return list.map((c) =>
    c.id === latest.id ? { ...c, notesText: text, notesName: notesName || '' } : c
  )
}

export function migrateConversations(storedList, legacyThread, legacySession) {
  if (Array.isArray(storedList) && storedList.length > 0) {
    return storedList
  }
  const thread = Array.isArray(legacyThread) ? legacyThread : []
  const sessionId = legacySession || crypto.randomUUID()
  const now = Date.now()
  return [
    {
      id: sessionId,
      sessionId,
      title: titleFromMessages(thread),
      createdAt: now,
      updatedAt: now,
      messages: thread,
    },
  ]
}

export function shouldRecordChatWorked(text) {
  const trimmed = (text || '').trim()
  if (!trimmed) return false
  if (SKIP_CHAT_WORKED.some((re) => re.test(trimmed))) return false
  if (/^walk me through it\b/i.test(trimmed)) return false
  if (looksLikeCheckAnswer(trimmed)) return false

  if (/^teach me\b/i.test(trimmed)) return true
  if (/^(help me|can you help|i need help|homework)\b/i.test(trimmed)) return true
  if (PROBLEM_HINT.test(trimmed) && trimmed.length > 20) return true

  return trimmed.length >= 24 && !looksLikeCheckAnswer(trimmed)
}

export function formatWhen(ts) {
  if (!ts) return ''
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

export function loadWorkedItems() {
  const items = storage.get(CONVO_KEYS.worked)
  return Array.isArray(items) ? items : []
}
