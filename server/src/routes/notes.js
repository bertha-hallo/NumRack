import { Router } from 'express'
import { extractNotesText, NotesError } from '../../../shared/extractText.js'
import { handleNotesUpload } from '../middleware/upload.js'

export const notesRouter = Router()

/**
 * POST /api/notes — multipart: file (PDF/TXT), sessionId (accepted, unused;
 * the frontend persists the returned text per conversation).
 * Response: { text, fileName, warning? } | { error }
 */
notesRouter.post('/notes', handleNotesUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF or TXT file.' })
    }
    const { text, fileName, warning } = await extractNotesText({
      buffer: req.file.buffer,
      fileName: req.file.originalname,
    })
    return res.json({ text, fileName, warning: warning || undefined })
  } catch (err) {
    if (err instanceof NotesError) {
      return res.status(err.status).json({ error: err.message })
    }
    console.error('Notes processing error:', err)
    return res.status(500).json({ error: "Couldn't read those notes. Please try another file." })
  }
})
