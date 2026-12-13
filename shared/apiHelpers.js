/**
 * Small helpers shared by the Vercel functions in api/.
 * `publicErrorMessage` comes from the CJS tutor backend (src/ai/groq.cjs).
 */
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { publicErrorMessage, GENERIC_MESSAGE } = require('../src/ai/groq.cjs')

/** Parse a JSON request body whether Vercel pre-parsed it or not. */
export async function getJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    return typeof req.body === 'string'
      ? JSON.parse(req.body || '{}')
      : req.body
  }
  const chunks = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

function isHttpError(err) {
  return err && err.name === 'HttpError' && typeof err.status === 'number'
}

/** Send the frontend's {error: string} shape; never leak provider dumps. */
export function sendError(res, err, fallback = GENERIC_MESSAGE, status = 502) {
  if (isHttpError(err)) {
    return res.status(err.status).json({ error: err.message })
  }
  return res
    .status(status)
    .json({ error: publicErrorMessage(err, fallback) })
}

export function methodNotAllowed(res) {
  res.setHeader('Allow', 'POST')
  return res.status(405).json({ error: 'Method not allowed. Use POST.' })
}

export { publicErrorMessage, GENERIC_MESSAGE }
