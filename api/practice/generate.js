/**
 * POST /api/practice/generate — Vercel Function adapter.
 * Body: { sessionId, topic?, count?, notesContext?, difficulty?, missed? }
 * Response: { questions: [{ id, question, answer, explanation }] }
 */
import { createRequire } from 'node:module'
import {
  getJsonBody,
  sendError,
  methodNotAllowed,
} from '../../shared/apiHelpers.js'

const require = createRequire(import.meta.url)
const { processPracticeGenerate } = require('../../src/ai/routes.cjs')

export const config = { runtime: 'nodejs', maxDuration: 60 }

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res)
  try {
    const body = await getJsonBody(req)
    const { questions } = await processPracticeGenerate(body)
    return res.status(200).json({ questions })
  } catch (err) {
    console.error('POST /api/practice/generate', err)
    return sendError(res, err, "Couldn't generate questions. Please try again.")
  }
}
