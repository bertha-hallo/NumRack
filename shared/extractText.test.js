import { describe, expect, it } from 'vitest'
import {
  extractNotesText,
  NotesError,
  MAX_FILE_SIZE,
  MAX_TEXT_CHARS,
} from './extractText.js'

const MINIMAL_PDF = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 44>>stream
BT /F1 24 Tf 100 700 Td (Hello notes) Tj ET
endstreamendobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`

describe('extractNotesText', () => {
  it('extracts text from a TXT upload', async () => {
    const result = await extractNotesText({
      buffer: new TextEncoder().encode('Quadratic formula practice'),
      fileName: 'class-notes.txt',
    })
    expect(result).toEqual({
      text: 'Quadratic formula practice',
      fileName: 'class-notes.txt',
      warning: null,
    })
  })

  it('extracts selectable text from a PDF upload', async () => {
    const result = await extractNotesText({
      buffer: new TextEncoder().encode(MINIMAL_PDF),
      fileName: 'lesson.pdf',
    })
    expect(result.text).toContain('Hello notes')
    expect(result.fileName).toBe('lesson.pdf')
  })

  it('truncates over-long notes to 12,000 chars with a warning', async () => {
    const result = await extractNotesText({
      buffer: new TextEncoder().encode('a'.repeat(MAX_TEXT_CHARS + 500)),
      fileName: 'long.txt',
    })
    expect(result.text).toHaveLength(MAX_TEXT_CHARS)
    expect(result.warning).toContain('12,000')
  })

  it('rejects unsupported extensions', async () => {
    await expect(
      extractNotesText({ buffer: new TextEncoder().encode('x'), fileName: 'notes.docx' })
    ).rejects.toMatchObject({ status: 400 })
  })

  it('rejects empty files', async () => {
    await expect(
      extractNotesText({ buffer: new Uint8Array(0), fileName: 'empty.txt' })
    ).rejects.toMatchObject({ status: 400 })
  })

  it('rejects files over the size limit', async () => {
    await expect(
      extractNotesText({ buffer: new Uint8Array(MAX_FILE_SIZE + 1), fileName: 'big.txt' })
    ).rejects.toMatchObject({ status: 413 })
  })

  it('rejects whitespace-only text with 422 (image/scanned PDF case)', async () => {
    await expect(
      extractNotesText({ buffer: new TextEncoder().encode('   \n'), fileName: 'blank.txt' })
    ).rejects.toBeInstanceOf(NotesError)
    await expect(
      extractNotesText({ buffer: new TextEncoder().encode('   \n'), fileName: 'blank.txt' })
    ).rejects.toMatchObject({ status: 422 })
  })

  it('rejects a file with a PDF name but no PDF signature', async () => {
    await expect(
      extractNotesText({ buffer: new TextEncoder().encode('not a pdf'), fileName: 'fake.pdf' })
    ).rejects.toMatchObject({ status: 400 })
  })

  it('rejects non-UTF-8 text files', async () => {
    await expect(
      extractNotesText({ buffer: new Uint8Array([0xff, 0xfe, 0x00]), fileName: 'bad.txt' })
    ).rejects.toMatchObject({ status: 400 })
  })
})
