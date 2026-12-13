/**
 * Change the stored student name (same localStorage key as welcome)
 */

import { useState } from 'react'
import { Input } from './Field'
import Button from './Button'

export default function NameSettings({ studentName, onSave, compact = false }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(studentName || '')
  const [error, setError] = useState('')

  const startEdit = () => {
    setValue(studentName || '')
    setError('')
    setEditing(true)
  }

  const save = (e) => {
    e?.preventDefault()
    const trimmed = value.trim()
    if (trimmed.length < 2) {
      setError('Enter a name so the tutor knows what to call you.')
      return
    }
    if (trimmed.length > 40) {
      setError('Please use a shorter name (40 characters max).')
      return
    }
    onSave(trimmed)
    setEditing(false)
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={startEdit}
        className="text-sm text-ink-soft hover:text-leaf-deep underline underline-offset-2 decoration-graph hover:decoration-leaf rounded"
      >
        Change name
      </button>
    )
  }

  return (
    <form onSubmit={save} className={compact ? 'space-y-2' : 'max-w-xs space-y-2 mt-3'}>
      <Input
        id={compact ? 'change-student-name-rail' : 'change-student-name'}
        label={compact ? undefined : 'What should I call you?'}
        aria-label={compact ? 'Your name' : undefined}
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          if (error) setError('')
        }}
        autoComplete="given-name"
        autoFocus
        error={error}
      />
      <div className="flex gap-2">
        <Button type="submit" variant="primary" className="!px-4 !py-1.5 text-sm">
          Save
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="!py-1.5 text-sm"
          onClick={() => {
            setEditing(false)
            setError('')
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
