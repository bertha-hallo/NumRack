/**
 * POST /api/practice/check — Vercel Function adapter.
 * Body: { sessionId, questionId?, question, correctAnswer, studentAnswer }
 * Response: { correct: boolean, feedback: string }
 */
import { createRequire } from 'node:module'
import {
  getJsonBody,
  sendError,
  methodNotAllowed,
} from '../../shared/apiHelpers.js'

const require = createRequire(import.meta.url)
const { processPracticeCheck } = require('../../src/ai/routes.cjs')

export const config = { runtime: 'nodejs', maxDuration: 60 }

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res)
  try {
    const body = await getJsonBody(req)
    const result = await processPracticeCheck(body)
    return res.status(200).json(result)
  } catch (err) {
    console.error('POST /api/practice/check', err)
    return sendError(res, err, "Couldn't check your answer. Please try again.")
  }
}
