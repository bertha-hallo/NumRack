/**
 * Dashboard view
 * One ask-line up front, then option cards: continue, notes, topics
 */

import { useEffect, useRef, useState } from 'react'
import NotesChip from '../components/NotesChip'
import TopicPicker from '../components/TopicPicker'
import NameSettings from '../components/NameSettings'
import Button from '../components/Button'
import StudentAvatar from '../components/StudentAvatar'
import { formatWhen } from '../lib/conversations'

const QUICK_STARTS = [
  { glyph: '×', text: 'Help me factor x² − 9' },
  { glyph: '½', text: 'Explain fractions with a pizza' },
  { glyph: '=', text: 'Walk me through a linear equation' },
]

const iconProps = {
  className: 'w-6 h-6',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

function ResumeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.12-.88L3 20l1.05-3.15A7.54 7.54 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      <path d="M10 9.5l4 2.5-4 2.5z" />
    </svg>
  )
}

function NotesIcon() {
  return (
    <svg {...iconProps}>
      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  )
}

function TopicsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z" />
    </svg>
  )
}

function Chevron({ open }) {
  return (
    <svg
      className={`dash-chev w-5 h-5 shrink-0 text-ink-soft transition-transform duration-150 ${open ? 'rotate-90' : ''}`}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.5 4.5L13 10l-5.5 5.5" />
    </svg>
  )
}

/**
 * One option on the home screen: a small sheet of graph paper with a
 * coloured icon, a faint maths symbol in the corner, and a title.
 */
function ActionCard({ tone, glyph, icon, title, description, onClick, trailing, expanded, controls }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={expanded}
        aria-controls={controls}
        data-tone={tone}
        className="dash-card group"
      >
        <span className="dash-card-glyph" aria-hidden="true">{glyph}</span>
        <span className="dash-card-icon">{icon}</span>
        <span className="dash-card-body">
          <span className="dash-card-title">
            <span className="dash-card-name">{title}</span>
            {trailing}
          </span>
          <span className="dash-card-desc">{description}</span>
        </span>
        <Chevron open={expanded} />
      </button>
    </li>
  )
}

function ReviewIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 7h16M4 12h16M4 17h10" />
      <path d="M19 15l-2 2 2 2" />
    </svg>
  )
}

export default function Dashboard({
  studentName,
  hasNotes,
  notesFileName,
  recentChat,
  onAsk,
  onOpenChat,
  onUseNotes,
  onSelectTopic,
  onChangeName,
  dueReviewCount = 0,
  onRevisitMistakes,
}) {
  const [topicOpen, setTopicOpen] = useState(false)
  const topicRef = useRef(null)
  const [question, setQuestion] = useState('')
  const greetingName = (studentName || '').trim()

  // The picker opens below the cards; bring it into view on short screens
  useEffect(() => {
    if (!topicOpen || !topicRef.current) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    topicRef.current.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [topicOpen])

  const submit = (text) => {
    const trimmed = (text ?? question).trim()
    if (!trimmed) return
    setQuestion('')
    onAsk(trimmed)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    submit()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  const actions = [
    recentChat && {
      key: 'resume',
      tone: 'leaf',
      glyph: '∫',
      icon: <ResumeIcon />,
      title: 'Pick up where you left off',
      description: `${recentChat.title || 'Your last chat'} · ${formatWhen(recentChat.updatedAt)}`,
      onClick: () => onOpenChat(recentChat.id),
    },
    dueReviewCount > 0 && {
      key: 'review',
      tone: 'coral',
      glyph: '≠',
      icon: <ReviewIcon />,
      title: 'Revisit mistakes',
      description: `${dueReviewCount} ${dueReviewCount === 1 ? 'question' : 'questions'} due for another try`,
      onClick: onRevisitMistakes,
      trailing: (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-coral text-white text-xs font-bold">
          {dueReviewCount}
        </span>
      ),
    },
    {
      key: 'notes',
      tone: 'lemon',
      glyph: 'Σ',
      icon: <NotesIcon />,
      title: 'Use my notes',
      description: hasNotes
        ? `Start a new chat from ${notesFileName}`
        : 'Start a new chat from a PDF or pasted notes.',
      onClick: onUseNotes,
      trailing: hasNotes ? <NotesChip fileName={notesFileName} /> : null,
    },
    {
      key: 'topics',
      tone: 'sky',
      glyph: 'π',
      icon: <TopicsIcon />,
      title: 'Pick a topic',
      description: 'Number sense, algebra, geometry, data and probability',
      onClick: () => setTopicOpen((open) => !open),
      expanded: topicOpen,
      controls: 'topic-picker',
    },
  ].filter(Boolean)

  return (
    <div className="dash-root relative z-10">
      <div className="dash-top">
        <header className="dash-head">
          <div className="flex items-center gap-3 sm:gap-4">
            <StudentAvatar name={greetingName} size={56} />
            <div className="min-w-0">
              <h1 className="page-title">
                Hello{greetingName ? `, ${greetingName}` : ''}.
              </h1>
              <p className="dash-sub">What are we working on today?</p>
            </div>
          </div>
        </header>

        {/* Ask-line */}
        <form onSubmit={handleSubmit} className="dash-ask-form">
          <label htmlFor="main-first-field" className="sr-only">
            Type a maths question
          </label>
          <div className="sheet dash-ask flex items-end gap-2 p-2 focus-within:border-leaf focus-within:ring-2 focus-within:ring-leaf/25 transition-shadow">
            <textarea
              id="main-first-field"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a problem, like 3x + 5 = 20"
              className="flex-1 resize-none bg-transparent px-3 py-2 text-lg text-ink placeholder:text-ink-soft focus:outline-none"
            />
            <Button type="submit" variant="primary" disabled={!question.trim()} className="shrink-0 !px-5 !py-3">
              Ask
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2">
          {QUICK_STARTS.map(({ glyph, text }) => (
            <button
              key={text}
              type="button"
              onClick={() => submit(text)}
              className="chat-suggestion dash-chip"
            >
              <span className="dash-chip-glyph" aria-hidden="true">{glyph}</span>
              {text}
            </button>
          ))}
        </div>
      </div>

      {/* Options: a row of cards on wide screens, stacked on narrow ones */}
      <div className="dash-actions-wrap">
        <ul className="dash-actions" data-count={actions.length}>
          {actions.map(({ key, ...card }) => (
            <ActionCard key={key} {...card} />
          ))}
        </ul>

        {topicOpen && (
          <div id="topic-picker" ref={topicRef} className="dash-panel sheet animate-fade-in">
            <TopicPicker
              onSelectTopic={(topic) => {
                setTopicOpen(false)
                onSelectTopic(topic)
              }}
            />
          </div>
        )}
      </div>

      {onChangeName && (
        <div className="mt-8 md:hidden">
          <NameSettings studentName={greetingName} onSave={onChangeName} />
        </div>
      )}
    </div>
  )
}
