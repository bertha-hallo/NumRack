import express from 'express'
import cors from 'cors'
import { createRequire } from 'node:module'
import { notesRouter } from './routes/notes.js'

const require = createRequire(import.meta.url)
const { createAiRouter } = require('../../src/ai/index.cjs')

// Load server/.env when present (local dev); Vercel provides env vars itself.
try {
  process.loadEnvFile(new URL('../.env', import.meta.url))
} catch {
  /* no .env file — rely on real environment variables */
}

const PORT = process.env.PORT || 3001

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/health', (_req, res) => res.json({ ok: true }))
app.use('/api', notesRouter)
app.use('/api', createAiRouter())

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }))

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Server error:', err)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

app.listen(PORT, () => {
  console.log(`MathMate server listening on http://localhost:${PORT}`)
})
