/**
 * POST /api/notes (redirected from /api/notes in netlify.toml)
 * Multipart: file (PDF/TXT), sessionId (accepted, unused).
 * Response: { text, fileName, warning? } | { error }
 * Extraction logic lives in shared/extractText.js, also used by server/.
 */
import { extractNotesText, NotesError } from '../../shared/extractText.js'

export default async function handler(request) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || typeof file.arrayBuffer !== 'function') {
      return Response.json(
        { error: 'Please upload a PDF or TXT file.' },
        { status: 400 }
      )
    }

    const buffer = new Uint8Array(await file.arrayBuffer())
    const { text, fileName, warning } = await extractNotesText({
      buffer,
      fileName: file.name || 'uploaded-notes',
    })

    return Response.json({ text, fileName, warning: warning || undefined })
  } catch (err) {
    if (err instanceof NotesError) {
      return Response.json({ error: err.message }, { status: err.status })
    }
    console.error('Notes processing error:', err)
    return Response.json(
      { error: "Couldn't read those notes. Please try another file." },
      { status: 500 }
    )
  }
}
