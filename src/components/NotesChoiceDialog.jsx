/**
 * Notes for this chat — keep, switch file, or continue without.
 */

import { useEffect, useRef } from 'react'
import Button from './Button'

function shortLabel(name, fallback, max = 36) {
  const text = String(name || '').trim() || fallback
  if (text.length <= max) return text
  return `${text.slice(0, max - 1)}…`
}

export default function NotesChoiceDialog({
  open,
  hasNotes,
  notesFileName,
  recentNotesName,
  choosing,
  onUseRecent,
  onChooseFile,
  onRemove,
  onKeep,
  onContinueWithout,
}) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const node = panelRef.current?.querySelector('button:not([disabled])')
    node?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (hasNotes) onKeep?.()
        else onContinueWithout?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, hasNotes, onKeep, onContinueWithout])

  if (!open) return null

  const currentLabel = shortLabel(notesFileName, 'your class notes')
  const recentLabel = shortLabel(recentNotesName, 'your previous notes')

  return (
    <div className="notes-dialog-backdrop" role="presentation">
      <div
        ref={panelRef}
        className="notes-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notes-dialog-title"
        aria-describedby="notes-dialog-desc"
      >
        <h2 id="notes-dialog-title" className="notes-dialog-title font-display">
          Class notes for this chat
        </h2>
        <p id="notes-dialog-desc" className="notes-dialog-desc">
          {hasNotes
            ? `This conversation is using ${currentLabel}. You can keep them, switch to another file, or remove them from this chat only.`
            : recentNotesName
              ? 'Would you like to use class notes here? They will stay in this conversation and will not be applied to your other chats.'
              : 'You can add class notes to this conversation. They will stay here only, and will not follow you into other chats.'}
        </p>

        <div className="notes-dialog-actions">
          {hasNotes ? (
            <>
              <Button variant="primary" onClick={onKeep} disabled={choosing}>
                Keep these notes
              </Button>
              <Button variant="secondary" onClick={onChooseFile} disabled={choosing}>
                {choosing ? 'Opening file…' : 'Choose a different file'}
              </Button>
              <Button variant="ghost" onClick={onRemove} disabled={choosing} className="notes-dialog-quiet">
                Remove notes from this chat
              </Button>
            </>
          ) : (
            <>
              {recentNotesName && (
                <Button variant="primary" onClick={onUseRecent} disabled={choosing}>
                  Use {recentLabel}
                </Button>
              )}
              <Button
                variant={recentNotesName ? 'secondary' : 'primary'}
                onClick={onChooseFile}
                disabled={choosing}
              >
                {choosing ? 'Opening file…' : 'Choose a PDF or text file'}
              </Button>
              <Button
                variant="ghost"
                onClick={onContinueWithout}
                disabled={choosing}
                className="notes-dialog-quiet"
              >
                Continue without notes
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
