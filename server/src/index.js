import express from 'express'
import cors from 'cors'
import { notesRouter } from './routes/notes.js'

const PORT = process.env.PORT || 3001

const app = express()
app.use(cors())

app.get('/health', (_req, res) => res.json({ ok: true }))
app.use('/api', notesRouter)

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }))

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Server error:', err)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

app.listen(PORT, () => {
  console.log(`MathMate server listening on http://localhost:${PORT}`)
})
