/**
 * Notes view
 * Upload or paste class notes
 */

import { useState, useRef } from 'react'
import { Textarea } from '../components/Field'
import Button from '../components/Button'
import ErrorNote from '../components/ErrorNote'
import NotesChip from '../components/NotesChip'
import { processTextNotes, getPreview } from '../lib/notes'
import { uploadNotes } from '../lib/api'

function isPdfName(name) {
  return /\.pdf$/i.test(name || '')
}

export default function Notes({
  currentNotes,
  currentFileName,
  sessionId,
  onSaveNotes,
  onClearNotes,
}) {
  const savedIsPdf = isPdfName(currentFileName)
  const [pasteText, setPasteText] = useState(
    currentNotes && !savedIsPdf ? currentNotes : ''
  )
  const [fileText, setFileText] = useState(
    currentNotes && savedIsPdf ? currentNotes : ''
  )
  const [preview, setPreview] = useState(
    currentNotes && !savedIsPdf ? getPreview(currentNotes) : ''
  )
  const [fileName, setFileName] = useState(currentFileName || '')
  const [warning, setWarning] = useState('')
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)

  const fileInputRef = useRef(null)

  const handlePasteChange = (e) => {
    const text = e.target.value
    setPasteText(text)
    setFileText('')

    const result = processTextNotes(text)
    setPreview(getPreview(result.text))
    setWarning(result.warning || '')
    setFileName('')
    setError('')
  }

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setProcessing(true)
    setError('')
    setWarning('')

    try {
      const result = await uploadNotes({ file, sessionId })
      if (!result.text?.trim()) {
        setError('This looks like an image PDF with almost no selectable text. Paste the notes as text instead.')
        return
      }
      const pdf = isPdfName(result.fileName) || file.type === 'application/pdf'
      setFileText(result.text)
      setFileName(result.fileName)
      setWarning(result.warning || '')
      if (pdf) {
        setPasteText('')
        setPreview('')
      } else {
        setPasteText(result.text)
        setPreview(getPreview(result.text))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessing(false)
      e.target.value = ''
    }
  }

  const handleSave = () => {
    const text = (fileText || pasteText).trim()
    if (!text) {
      setError('Paste or upload some notes first. Empty notes will not be saved.')
      return
    }

    const result = processTextNotes(text)
    if (!result.text.trim()) {
      setError('Paste or upload some notes first. Empty notes will not be saved.')
      return
    }
    const usingFile = Boolean(fileName && fileText.trim())
    onSaveNotes(result.text, usingFile ? fileName : 'Pasted notes')
  }

  const handleClear = () => {
    setPasteText('')
    setFileText('')
    setPreview('')
    setFileName('')
    setWarning('')
    setError('')
    onClearNotes()
  }

  const hasPdfDraft = isPdfName(fileName) && fileText.trim().length > 0
  const hasDraft = pasteText.trim().length > 0 || fileText.trim().length > 0
  const hasExistingNotes = currentNotes && currentNotes.length > 0

  return (
    <div className="max-w-reading notes-page">
      <div className="mb-8">
        <h1 className="page-title mb-2">
          Add your class notes
        </h1>
        <p className="text-ink-soft text-lg">
          Paste notes or upload a PDF to start a new chat. Those notes stay in that chat only.
        </p>
      </div>

      {hasExistingNotes && (
        <div className="bg-lemon-wash border border-lemon/60 rounded-xl p-4 sm:p-5 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <NotesChip fileName={currentFileName} />
              <p className="font-semibold text-ink mt-2 break-words">{currentFileName || 'Saved notes'}</p>
              {!isPdfName(currentFileName) && (
                <p className="text-sm text-ink-soft mt-2 whitespace-pre-wrap break-words">
                  {getPreview(currentNotes)}
                </p>
              )}
            </div>
            <Button variant="secondary" onClick={handleClear}>
              Clear
            </Button>
          </div>
          <p className="text-sm text-leaf-deep font-medium mt-3">
            Use these notes to start a new chat. They will not follow other conversations.
          </p>
        </div>
      )}

      <Textarea
        id="notes-paste"
        label={hasExistingNotes ? 'Replace or edit notes' : 'Paste your notes'}
        value={pasteText}
        onChange={handlePasteChange}
        placeholder="Paste or type your class notes here..."
        rows={8}
        className="mb-4"
      />

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          onChange={handleFileSelect}
          className="sr-only"
          id="notes-file"
        />
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={processing}
        >
          {processing ? 'Uploading…' : 'Choose a PDF or text file'}
        </Button>

        {fileName && (
          <span className="text-sm text-ink-soft break-words">
            {fileName}
          </span>
        )}
      </div>

      {warning && (
        <p className="notes-truncate-warning mb-4" role="status">
          {warning}
        </p>
      )}

      {error && (
        <ErrorNote message={error} className="mb-4" />
      )}

      {hasDraft && preview && !hasPdfDraft && (
        <div className="sheet p-4 sm:p-5 mb-6">
          <h2 className="text-sm font-semibold text-ink-soft mb-2">Preview</h2>
          <p className="text-sm text-ink whitespace-pre-wrap break-words">
            {preview}
          </p>
        </div>
      )}

      <div className="notes-actions">
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={!hasDraft || processing}
        >
          Use these notes
        </Button>
        {(hasDraft || hasExistingNotes) && (
          <Button
            variant="secondary"
            onClick={handleClear}
            disabled={processing}
          >
            Clear
          </Button>
        )}
      </div>
    </div>
  )
}
