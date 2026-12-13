/**
 * Client-side notes helpers (paste size, preview, merge).
 * PDF/TXT extraction is Person 3's backend: POST /api/notes
 */

const MAX_CHARS = 12000
const WARN_CHARS = 10000

/**
 * Validate and process pasted or typed notes
 */
export function processTextNotes(text) {
  const trimmed = text.trim()
  
  if (!trimmed) {
    return { text: '', warning: null, error: null }
  }

  const truncated = trimmed.slice(0, MAX_CHARS)
  let warning = null
  if (trimmed.length > MAX_CHARS) {
    warning = `These notes were longer than ${MAX_CHARS.toLocaleString()} characters. I kept the first ${MAX_CHARS.toLocaleString()} and dropped the rest.`
  } else if (trimmed.length > WARN_CHARS) {
    warning = `These notes are long (over ${WARN_CHARS.toLocaleString()} characters). I'll use up to ${MAX_CHARS.toLocaleString()}.`
  }

  return {
    text: truncated,
    warning,
    error: null,
    charCount: truncated.length,
  }
}

/**
 * Combine existing notes with another upload or paste.
 */
export function mergeNotes(existing, added, addedName = '') {
  const current = String(existing || '').trim()
  const extra = String(added || '').trim()
  if (!extra) return processTextNotes(current)
  if (!current) return processTextNotes(extra)
  const label = String(addedName || '').trim()
  const heading = label ? `--- Additional notes (${label}) ---` : '--- Additional notes ---'
  return processTextNotes(`${current}\n\n${heading}\n${extra}`)
}

export function mergeNotesNames(existingName, addedName) {
  const current = String(existingName || '').trim()
  const extra = String(addedName || '').trim()
  if (!current) return extra || 'Pasted notes'
  if (!extra || current === extra) return current
  if (current.split(' + ').includes(extra)) return current
  return `${current} + ${extra}`
}

/**
 * Get a preview of notes (first N characters)
 */
export function getPreview(text, maxLength = 400) {
  if (!text) return ''
  
  const trimmed = text.trim()
  if (trimmed.length <= maxLength) return trimmed
  
  return trimmed.slice(0, maxLength).trim() + '...'
}
