/**
 * POST /api/chat — Vercel Function adapter over src/ai/routes.cjs.
 * Frontend (src/lib/api.js sendChat) sends
 *   { sessionId, message, studentName, mode, stream, notesContext?, history?, messages? }
 * and reads either an SSE stream ({delta}…{done, reply, meta}) or
 * JSON { reply, meta: { usedNotes } }. Errors: { error: string }.
 */
import { createRequire } from 'node:module'
import {
  getJsonBody,
  sendError,
  methodNotAllowed,
  publicErrorMessage,
  GENERIC_MESSAGE,
} from '../shared/apiHelpers.js'

const require = createRequire(import.meta.url)
const { processChat } = require('../src/ai/routes.cjs')

export const config = { runtime: 'nodejs', maxDuration: 60 }

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res)

  let body
  try {
    body = await getJsonBody(req)
  } catch {
    return res.status(400).json({ error: "That request didn't go through." })
  }

  const wantsStream =
    body?.stream === true ||
    String(req.headers?.accept || '').includes('text/event-stream')

  try {
    if (!wantsStream) {
      const { reply, meta } = await processChat(body)
      return res.status(200).json({ reply, meta })
    }

    let headersSent = false
    const sendHeaders = () => {
      if (headersSent) return
      res.status(200)
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-transform')
      res.setHeader('Connection', 'keep-alive')
      if (typeof res.flushHeaders === 'function') res.flushHeaders()
      headersSent = true
    }

    try {
      const result = await processChat(body, {
        onDelta: async (piece) => {
          sendHeaders()
          res.write(`data: ${JSON.stringify({ delta: piece })}\n\n`)
        },
      })
      if (!result.streamed) {
        return res.status(200).json({ reply: result.reply, meta: result.meta })
      }
      sendHeaders()
      res.write(
        `data: ${JSON.stringify({ done: true, reply: result.reply, meta: result.meta })}\n\n`
      )
      return res.end()
    } catch (err) {
      if (headersSent) {
        console.error('POST /api/chat stream', err)
        res.write(
          `data: ${JSON.stringify({ error: publicErrorMessage(err, GENERIC_MESSAGE) })}\n\n`
        )
        return res.end()
      }
      throw err
    }
  } catch (err) {
    console.error('POST /api/chat', err)
    return sendError(res, err, GENERIC_MESSAGE)
  }
}
