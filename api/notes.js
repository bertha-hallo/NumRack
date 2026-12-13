/**
 * POST /api/notes — Vercel Function adapter (mirrors server/src/routes/notes.js).
 * Multipart: file (PDF/TXT), sessionId (accepted, unused).
 * Response: { text, fileName, warning? } | { error }
 * Extraction logic lives in shared/extractText.js.
 */
import multer from 'multer'
import {
  extractNotesText,
  NotesError,
  MAX_FILE_SIZE,
} from '../shared/extractText.js'
import { methodNotAllowed } from '../shared/apiHelpers.js'

export const config = { runtime: 'nodejs', maxDuration: 60 }

const MAX_FILE_SIZE_MB = Math.round(MAX_FILE_SIZE / (1024 * 1024))

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = file.originalname.split('.').pop()?.toLowerCase()
    const okMime =
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'text/plain' ||
      file.mimetype === 'application/octet-stream'
    if ((ext === 'pdf' || ext === 'txt') && okMime) cb(null, true)
    else cb(new NotesError('Please upload a PDF or TXT file.', 400))
  },
}).single('file')

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res)

  upload(req, res, async (err) => {
    if (err) {
      if (err instanceof NotesError) {
        return res.status(err.status).json({ error: err.message })
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res
          .status(413)
          .json({ error: `File exceeds the ${MAX_FILE_SIZE_MB}MB limit.` })
      }
      return res.status(400).json({ error: 'Please upload a PDF or TXT file.' })
    }

    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Please upload a PDF or TXT file.' })
      }
      const { text, fileName, warning } = await extractNotesText({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
      })
      const payload = { text, fileName }
      if (warning) payload.warning = warning
      return res.status(200).json(payload)
    } catch (e) {
      if (e instanceof NotesError) {
        return res.status(e.status).json({ error: e.message })
      }
      console.error('POST /api/notes', e)
      return res
        .status(500)
        .json({ error: "Couldn't read those notes. Please try another file." })
    }
  })
}
