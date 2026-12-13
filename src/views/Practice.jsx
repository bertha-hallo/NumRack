/**
 * Practice view
 * Generated questions with checking and feedback
 */

import { useState } from 'react'
import Avatar from '../components/Avatar'
import Button from '../components/Button'
import { Input } from '../components/Field'
import ErrorNote from '../components/ErrorNote'
import RedPenMark from '../components/RedPenMark'
import NotesChip from '../components/NotesChip'
import MathText from '../components/MathText'

function PracticeHeader({ title, children, action }) {
  return (
    <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
      <div>
        <h1 className="page-title mb-2">{title}</h1>
        {children}
      </div>
      {action}
    </div>
  )
}

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', desc: 'One step, friendly numbers' },
  { value: 'medium', label: 'Medium', desc: 'Two or three steps, like classwork' },
  { value: 'challenge', label: 'Challenge', desc: 'Several steps, exam style' },
]

export default function Practice({
  questions,
  status, // 'idle' | 'generating' | 'ready' | 'error'
  hasNotes,
  notesFileName,
  error,
  onGenerate,
  onCheck,
  onShowMeWhy,
  onNewSet,
  checkingId,
  difficulty = 'medium',
  onSetDifficulty,
  dueReviewCount = 0,
  onRevisitMistakes,
}) {
  const [answers, setAnswers] = useState({})
  const [feedback, setFeedback] = useState({})

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const handleCheck = async (question) => {
    const studentAnswer = answers[question.id]?.trim()
    if (!studentAnswer) return

    const result = await onCheck(question, studentAnswer)
    if (result) {
      setFeedback((prev) => ({
        ...prev,
        [question.id]: result,
      }))
    }
  }

  const handleNewSet = () => {
    setAnswers({})
    setFeedback({})
    onNewSet()
  }

  const handleTryAgain = (questionId) => {
    setFeedback((prev) => {
      const next = { ...prev }
      delete next[questionId]
      return next
    })
  }

  // Initial state - no questions yet
  if (status === 'idle' && (!questions || questions.length === 0)) {
    return (
      <div className="max-w-reading">
        <PracticeHeader title="Practice">
          <p className="text-ink-soft text-lg">
            Get three questions to test what you know. I'll check each answer.
          </p>
        </PracticeHeader>

        {hasNotes && (
          <div className="mb-6">
            <NotesChip fileName={notesFileName} />
            <p className="text-ink-soft mt-2">
              Questions will be based on your notes.
            </p>
          </div>
        )}

        <div className="mb-6">
          <p className="text-sm font-semibold text-ink mb-2">Difficulty</p>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => onSetDifficulty?.(d.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  difficulty === d.value
                    ? 'bg-leaf text-white'
                    : 'bg-paper-raised border border-graph text-ink-soft hover:border-leaf/50'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-soft mt-1">
            {DIFFICULTIES.find((d) => d.value === difficulty)?.desc}
          </p>
        </div>

        {dueReviewCount > 0 && (
          <button
            type="button"
            onClick={onRevisitMistakes}
            className="mb-6 w-full text-left sheet p-4 border-coral/40 hover:border-coral transition-colors"
          >
            <p className="font-display font-bold text-ink">
              Revisit mistakes
              <span className="ml-2 inline-flex items-center justify-center w-6 h-6 rounded-full bg-coral text-white text-xs font-bold">
                {dueReviewCount}
              </span>
            </p>
            <p className="text-sm text-ink-soft mt-0.5">
              {dueReviewCount === 1 ? '1 question' : `${dueReviewCount} questions`} due for another try
            </p>
          </button>
        )}

        <Button id="practice-generate" variant="primary" onClick={() => onGenerate()} className="!px-6 !py-3">
          Get questions
        </Button>
      </div>
    )
  }

  // Generating state
  if (status === 'generating') {
    return (
      <div className="max-w-reading" aria-busy="true">
        <PracticeHeader title="Practice">
          <p className="text-ink-soft text-lg" role="status">
            {hasNotes
              ? 'Writing three questions from your notes...'
              : 'Writing three questions...'}
          </p>
        </PracticeHeader>

        <div className="space-y-4" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="sheet p-5 animate-pulse">
              <div className="h-4 w-3/4 rounded bg-graph mb-3" />
              <div className="h-4 w-1/2 rounded bg-graph mb-5" />
              <div className="h-11 rounded-lg bg-graph/70" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Ready with no questions is a failed generate — don't show a blank set
  if (status === 'error' || (status === 'ready' && (!questions || questions.length === 0))) {
    return (
      <div className="max-w-reading">
        <PracticeHeader title="Practice" />

        <ErrorNote
          message={error || "Couldn't generate questions. Please try again."}
          onRetry={() => onGenerate()}
          className="mb-6"
        />
      </div>
    )
  }

  const checkedCount = Object.keys(feedback).filter((id) => feedback[id] && !feedback[id].error).length
  const correctCount = Object.values(feedback).filter((f) => f && !f.error && f.correct).length
  const allChecked = checkedCount === questions.length && questions.length > 0

  let difficultySuggestion = null
  if (allChecked) {
    if (correctCount === questions.length && difficulty !== 'challenge') {
      const next = difficulty === 'easy' ? 'medium' : 'challenge'
      difficultySuggestion = { text: `All ${correctCount} correct! Try ${next === 'challenge' ? 'Challenge' : 'Medium'}?`, level: next }
    } else if (correctCount <= 1 && difficulty !== 'easy') {
      difficultySuggestion = { text: 'That was tough. Try Easy to build confidence?', level: 'easy' }
    }
  }

  // Ready state - showing questions
  return (
    <div className="max-w-reading">
      <PracticeHeader
        title={`Practice set${difficulty !== 'medium' ? ` · ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}` : ''}`}
        action={
          <Button variant="secondary" onClick={handleNewSet}>
            New set
          </Button>
        }
      >
        {hasNotes && <NotesChip fileName={notesFileName} />}
      </PracticeHeader>

      <div className="space-y-5">
        {questions.map((question, index) => {
          const questionFeedback = feedback[question.id]
          const isChecking = checkingId === question.id
          const hasAnswer = answers[question.id]?.trim()
          const checkFailed = Boolean(questionFeedback?.error)
          const isChecked = Boolean(questionFeedback) && !checkFailed
          const correct = isChecked && questionFeedback.correct

          return (
            <section
              key={question.id}
              aria-label={`Question ${index + 1}`}
              className={`sheet p-5 sm:p-6 transition-colors ${
                isChecked ? (correct ? 'border-leaf/50' : 'border-coral/40') : ''
              }`}
            >
              <div className="flex gap-4 mb-5">
                <span
                  className="font-display font-bold text-xl text-coral tabular-nums w-6 shrink-0 text-right"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <p className="flex-1 min-w-0 text-ink text-lg font-medium leading-relaxed border-l-2 border-[color:var(--color-margin)] pl-4">
                  <MathText text={question.question} />
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:pl-10">
                <Input
                  id={`answer-${question.id}`}
                  aria-label={`Answer to question ${index + 1}`}
                  placeholder="Your answer"
                  value={answers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && hasAnswer && !isChecked && !isChecking) {
                      e.preventDefault()
                      handleCheck(question)
                    }
                  }}
                  disabled={isChecked || isChecking}
                  className="flex-1"
                />
                <Button
                  variant="primary"
                  onClick={() => handleCheck(question)}
                  disabled={!hasAnswer || isChecked || isChecking}
                  className="sm:self-start !py-3"
                >
                  {isChecking ? 'Checking...' : 'Check answer'}
                </Button>
              </div>

              {checkFailed && (
                <div className="sm:pl-10 mt-3">
                  <ErrorNote
                    message={questionFeedback.feedback || "Couldn't check your answer. Please try again."}
                    onRetry={() => handleCheck(question)}
                  />
                </div>
              )}

              {isChecked && (
                <div className="mt-5 pt-5 border-t border-dashed border-graph sm:pl-10" role="status">
                  <div className="flex items-start gap-3">
                    <Avatar size={32} mood={correct ? 'happy' : 'idle'} />
                    <div className="flex-1 min-w-0">
                      <RedPenMark
                        correct={correct}
                        label={correct ? 'Correct' : 'Not quite'}
                      />
                      <p className="mt-2 text-ink-soft">
                        <MathText text={questionFeedback.feedback} />
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {!correct && (
                          <Button
                            variant="primary"
                            onClick={() => onShowMeWhy(question, answers[question.id])}
                          >
                            Show me why
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          onClick={() => handleTryAgain(question.id)}
                        >
                          Try again
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )
        })}
      </div>

      {difficultySuggestion && (
        <div className="mt-6 sheet p-4 border-leaf/40 flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink font-medium">{difficultySuggestion.text}</p>
          <Button
            variant="primary"
            onClick={() => {
              onSetDifficulty?.(difficultySuggestion.level)
              handleNewSet()
            }}
          >
            Switch to {difficultySuggestion.level.charAt(0).toUpperCase() + difficultySuggestion.level.slice(1)}
          </Button>
        </div>
      )}
    </div>
  )
}
