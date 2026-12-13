/**
 * Shared notes text extraction for the Express server and the Vercel function.
 * Pure logic only: buffer + fileName in, { text, fileName, warning } out.
 * Throws NotesError with an HTTP status the adapters map straight to a response.
 */
import { PDFParse } from 'pdf-parse'

// 4MB: safely under Vercel's 4.5MB function request-body cap (Hobby plan).
// Raise together with the 20MiB beta (Pro + 4GB memory) if ever needed.
export const MAX_FILE_SIZE = 4 * 1024 * 1024 // 4MB
export const MAX_FILE_SIZE_MB = MAX_FILE_SIZE / (1024 * 1024)
export const MAX_TEXT_CHARS = 12000

export class NotesError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'NotesError'
    this.status = status
  }
}

function extensionOf(fileName) {
  return String(fileName || '').split('.').pop()?.toLowerCase() || ''
}

async function extractPdfText(buffer) {
  const signature = new TextDecoder().decode(buffer.slice(0, 5))
  if (signature !== '%PDF-') {
    throw new NotesError('Invalid PDF file.', 400)
  }

  let parser
  try {
    parser = new PDFParse({ data: new Uint8Array(buffer) })
    const result = await parser.getText()
    return result.text || ''
  } catch (err) {
    if (err instanceof NotesError) throw err
    throw new NotesError("Couldn't read that PDF. Please try another file.", 400)
  } finally {
    if (parser) await parser.destroy().catch(() => {})
  }
}

function extractTxtText(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    throw new NotesError('That text file is not valid UTF-8 text.', 400)
  }
}

/**
 * @param {{ buffer: Uint8Array | ArrayBuffer, fileName: string }} input
 * @returns {Promise<{ text: string, fileName: string, warning: string | null }>}
 */
export async function extractNotesText({ buffer, fileName }) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer || [])
  const name = String(fileName || 'uploaded-notes')

  if (bytes.length === 0) {
    throw new NotesError('The uploaded file is empty.', 400)
  }
  if (bytes.length > MAX_FILE_SIZE) {
    throw new NotesError(`File exceeds the ${MAX_FILE_SIZE_MB}MB limit.`, 413)
  }

  const ext = extensionOf(name)
  let text
  if (ext === 'pdf') {
    text = await extractPdfText(bytes)
  } else if (ext === 'txt') {
    text = extractTxtText(bytes)
  } else {
    throw new NotesError('Only PDF and TXT files are supported.', 400)
  }

  text = String(text || '').trim()
  if (!text) {
    throw new NotesError('No readable text found in this document.', 422)
  }

  let warning = null
  if (text.length > MAX_TEXT_CHARS) {
    warning = `These notes were longer than ${MAX_TEXT_CHARS.toLocaleString()} characters. I kept the first ${MAX_TEXT_CHARS.toLocaleString()} and dropped the rest.`
    text = text.slice(0, MAX_TEXT_CHARS)
  }

  return { text, fileName: name, warning }
}
