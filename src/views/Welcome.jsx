/**
 * Welcome view
 * Student enters their name before starting
 */

import { useState } from 'react'
import MathMateLogo from '../components/MathMateLogo'
import Button from '../components/Button'

export default function Welcome({ onComplete, initialName = '', onBack }) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmed = name.trim()

    if (trimmed.length < 2) {
      setError('Enter a name so the tutor knows what to call you.')
      return
    }

    if (trimmed.length > 40) {
      setError('Please use a shorter name (40 characters max).')
      return
    }

    setError('')
    onComplete(trimmed)
  }

  return (
    <div className="min-h-[100dvh] math-bg flex items-center justify-center px-5 py-10 sm:p-8 relative overflow-hidden">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10 rounded-lg px-3 py-2 text-sm font-semibold text-leaf-deep hover:bg-leaf/10"
        >
          Back to homepage
        </button>
      )}

      <main className="w-full max-w-lg relative z-10">
        <MathMateLogo size="lg" showTagline className="mb-10 sm:mb-12" taglineClassName="md:ml-[3.75rem]" />

        <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[1.04] tracking-tight text-ink mb-9 sm:mb-10">
          Let's take maths <span className="swipe whitespace-nowrap">one step at a time.</span>
        </h1>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="student-name" className="block text-ink-soft mb-1">
            What should I call you?
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
            placeholder="Your name"
            autoComplete="given-name"
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'student-name-error' : undefined}
            className={`
              w-full bg-transparent font-display font-semibold text-3xl sm:text-4xl text-ink
              border-0 border-b-2 rounded-none px-0 py-2
              placeholder:text-ink-soft/55 placeholder:font-medium
              focus:outline-none focus:ring-0
              ${error ? 'border-coral' : 'border-ink/25 focus:border-leaf'}
              transition-colors duration-100
            `}
          />
          {error && (
            <p id="student-name-error" role="alert" className="mt-2 text-sm text-coral font-medium">
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" className="mt-8 w-full sm:w-auto !px-7 !py-3 text-base">
            Start learning
          </Button>
        </form>
      </main>
    </div>
  )
}
