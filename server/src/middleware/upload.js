import multer from 'multer'
import { MAX_FILE_SIZE, NotesError } from '../../../shared/extractText.js'

const OK_EXT = new Set(['pdf', 'txt'])
const OK_MIME = new Set(['application/pdf', 'text/plain', 'application/octet-stream'])

function fileFilter(_req, file, cb) {
  const ext = file.originalname.split('.').pop()?.toLowerCase()
  if (OK_EXT.has(ext) && (OK_MIME.has(file.mimetype) || !file.mimetype)) {
    cb(null, true)
  } else {
    cb(new NotesError('Please upload a PDF or TXT file.', 400))
  }
}

export const uploadNotesFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter,
}).single('file')

/** Wrap multer so its errors come back in the frontend's {error} shape. */
export function handleNotesUpload(req, res, next) {
  uploadNotesFile(req, res, (err) => {
    if (!err) return next()
    if (err instanceof NotesError) {
      return res.status(err.status).json({ error: err.message })
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(413)
        .json({ error: `File exceeds the ${MAX_FILE_SIZE / (1024 * 1024)}MB limit.` })
    }
    return res.status(400).json({ error: 'Please upload a PDF or TXT file.' })
  })
}
