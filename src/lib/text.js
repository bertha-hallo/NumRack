/**
 * Safe mini-markdown renderer for tutor messages
 * Supports: bold, headings, bullets, numbered lists, hr, $ and $$ maths
 * No raw HTML
 */

function splitDisplayMath(text) {
  const chunks = []
  const re = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g
  let last = 0
  let match
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      chunks.push({ type: 'text', value: text.slice(last, match.index) })
    }
    chunks.push({ type: 'display-math', tex: (match[1] || match[2]).trim() })
    last = match.index + match[0].length
  }
  if (last < text.length) {
    chunks.push({ type: 'text', value: text.slice(last) })
  }
  return chunks
}

function isHorizontalRule(line) {
  return /^(?:\*\s*){3,}$|^(?:-\s*){3,}$|^(?:_\s*){3,}$/.test(line)
}

function headingMatch(line) {
  const match = line.match(/^(#{1,3})\s+(.+)$/)
  if (!match) return null
  return { level: match[1].length, content: match[2] }
}

function bulletMatch(line) {
  const match = line.match(/^[-*•]\s+(.+)$/)
  return match ? match[1] : null
}

function numberedMatch(line) {
  const match = line.match(/^(\d+)\.\s+(.+)$/)
  if (!match) return null
  return { number: parseInt(match[1], 10), content: match[2] }
}

/**
 * Parse text into structured elements
 */
export function parseText(text) {
  if (!text) return []

  const elements = []
  const chunks = splitDisplayMath(text)

  for (const chunk of chunks) {
    if (chunk.type === 'display-math') {
      flushList(elements)
      elements.push({ type: 'display-math', tex: chunk.tex })
      continue
    }
    parseBlocks(chunk.value, elements)
  }

  flushList(elements)
  return elements
}

function flushList(elements) {
  // lists are already pushed as they close; no-op placeholder for readability
  void elements
}

function parseBlocks(text, elements) {
  const lines = text.split('\n')
  let currentList = null

  const endList = () => {
    if (currentList) {
      elements.push(currentList)
      currentList = null
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()

    if (!trimmed) {
      endList()
      if (elements.length > 0 && elements[elements.length - 1].type !== 'break') {
        elements.push({ type: 'break' })
      }
      continue
    }

    if (isHorizontalRule(trimmed)) {
      endList()
      elements.push({ type: 'hr' })
      continue
    }

    const heading = headingMatch(trimmed)
    if (heading) {
      endList()
      elements.push({
        type: 'heading',
        level: heading.level,
        content: parseLine(heading.content),
      })
      continue
    }

    const numbered = numberedMatch(trimmed)
    if (numbered) {
      if (!currentList || currentList.type !== 'list') {
        endList()
        currentList = { type: 'list', items: [] }
      }
      currentList.items.push({
        number: numbered.number,
        content: parseLine(numbered.content),
      })
      continue
    }

    const bullet = bulletMatch(trimmed)
    if (bullet) {
      if (!currentList || currentList.type !== 'ul') {
        endList()
        currentList = { type: 'ul', items: [] }
      }
      currentList.items.push({ content: parseLine(bullet) })
      continue
    }

    endList()
    elements.push({ type: 'paragraph', content: parseLine(trimmed) })
  }

  endList()
}

/**
 * Parse inline formatting: $math$, \(math\), **bold**
 */
export function parseLine(text) {
  const parts = []
  let remaining = text
  let key = 0

  const pushText = (content) => {
    if (content) parts.push({ type: 'text', content, key: key++ })
  }

  while (remaining) {
    const mathDollar = findInlineDollar(remaining)
    const mathParen = remaining.indexOf('\\(')
    const boldStart = remaining.indexOf('**')

    const candidates = []
    if (mathDollar !== -1) candidates.push({ type: 'math-dollar', index: mathDollar })
    if (mathParen !== -1) candidates.push({ type: 'math-paren', index: mathParen })
    if (boldStart !== -1) candidates.push({ type: 'bold', index: boldStart })

    if (candidates.length === 0) {
      pushText(remaining)
      break
    }

    candidates.sort((a, b) => a.index - b.index)
    const next = candidates[0]

    if (next.index > 0) {
      pushText(remaining.slice(0, next.index))
      remaining = remaining.slice(next.index)
      continue
    }

    if (next.type === 'math-dollar') {
      const end = remaining.indexOf('$', 1)
      if (end === -1) {
        pushText(remaining)
        break
      }
      const tex = remaining.slice(1, end).trim()
      if (tex) parts.push({ type: 'math', tex, key: key++ })
      remaining = remaining.slice(end + 1)
      continue
    }

    if (next.type === 'math-paren') {
      const end = remaining.indexOf('\\)', 2)
      if (end === -1) {
        pushText(remaining)
        break
      }
      const tex = remaining.slice(2, end).trim()
      if (tex) parts.push({ type: 'math', tex, key: key++ })
      remaining = remaining.slice(end + 2)
      continue
    }

    const boldEnd = remaining.indexOf('**', 2)
    if (boldEnd === -1) {
      pushText(remaining)
      break
    }
    const boldContent = remaining.slice(2, boldEnd)
    if (boldContent) {
      parts.push({ type: 'bold', content: boldContent, key: key++ })
    }
    remaining = remaining.slice(boldEnd + 2)
  }

  return parts
}

function findInlineDollar(text) {
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== '$') continue
    if (text[i + 1] === '$') {
      i += 1
      continue
    }
    const end = text.indexOf('$', i + 1)
    if (end === -1 || end === i + 1) continue
    if (text[end + 1] === '$') continue
    return i
  }
  return -1
}

/**
 * Generate a unique ID for messages
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
