/**
 * Worked questions — from chat and from practice, in separate sections
 */

import { useState } from 'react'
import Button from '../components/Button'
import MathText from '../components/MathText'
import { formatWhen } from '../lib/conversations'

function StatusMark({ status }) {
  if (status === 'correct') {
    return <span className="text-leaf-deep font-semibold text-sm">Correct</span>
  }
  if (status === 'not_quite') {
    return <span className="text-coral font-semibold text-sm">Not quite</span>
  }
  if (status === 'checked') {
    return <span className="text-sky font-semibold text-sm">Checked</span>
  }
  return <span className="text-ink-soft font-semibold text-sm">Walked through</span>
}

function ReviewBadge({ reviewItem }) {
  if (!reviewItem) return null
  if (reviewItem.streak >= 3) {
    return <span className="text-leaf-deep font-semibold text-xs ml-2">Cleared</span>
  }
  if (reviewItem.revisitCount > 0) {
    return <span className="text-ink-soft text-xs ml-2">Revisited {reviewItem.revisitCount}×</span>
  }
  return null
}

function WorkedRow({ item, selected, onSelect, reviewItem }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={`
        w-full text-left px-4 py-3 border rounded-xl transition-colors
        ${selected ? 'border-leaf bg-lemon-wash' : 'border-graph bg-paper-raised hover:border-leaf/50'}
      `}
    >
      <p className="text-ink font-medium line-clamp-2 break-words"><MathText text={item.question} /></p>
      <p className="text-sm mt-1 flex flex-wrap items-center gap-2">
        <StatusMark status={item.status} />
        <span className="text-ink-soft">{formatWhen(item.createdAt)}</span>
        <ReviewBadge reviewItem={reviewItem} />
      </p>
    </button>
  )
}

function Section({ title, items, selectedId, onSelect, empty, reviewSchedule = [] }) {
  return (
    <section className="mb-10">
      <h2 className="font-display font-bold text-xl text-ink mb-3">{title}</h2>
      {items.length === 0 ? (
        <p className="text-ink-soft border border-dashed border-graph rounded-xl px-4 py-3">
          {empty}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const reviewItem = reviewSchedule.find(
              (r) => r.question === item.question || r.question === item.question?.split('\n')[0]
            )
            return (
              <WorkedRow
                key={item.id}
                item={item}
                selected={item.id === selectedId}
                onSelect={onSelect}
                reviewItem={reviewItem}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}

export default function Worked({
  items,
  onOpenChat,
  onPracticeAgain,
  reviewSchedule = [],
}) {
  const [selectedId, setSelectedId] = useState(null)
  const selected = items.find((i) => i.id === selectedId) || null

  const fromChat = items
    .filter((i) => i.source === 'chat')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  const fromPractice = items
    .filter((i) => i.source === 'practice')
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  return (
    <div className="max-w-reading">
      <div className="mb-8">
        <h1 id="main-first-field" tabIndex={-1} className="page-title mb-2">
          Worked questions
        </h1>
        <p className="text-ink-soft text-lg">
          Problems you have done, from chat walkthroughs and practice checks.
        </p>
      </div>

      {selected && (
        <div className="mb-8 sheet border-leaf/40 p-5">
          <p className="text-sm text-ink-soft mb-1">
            {selected.source === 'practice' ? 'From practice' : 'From chat'}
          </p>
          <h3 className="font-display font-bold text-lg text-ink mb-2 break-words"><MathText text={selected.question} /></h3>
          <StatusMark status={selected.status} />
          {selected.studentAnswer && (
            <p className="mt-3 text-ink">
              <span className="text-ink-soft">Your answer: </span>
              <MathText text={selected.studentAnswer} />
            </p>
          )}
          {selected.feedback && (
            <p className="mt-2 text-ink-soft"><MathText text={selected.feedback} /></p>
          )}
          <div className="flex flex-wrap gap-3 mt-4">
            {selected.conversationId && (
              <Button variant="primary" onClick={() => onOpenChat(selected.conversationId)}>
                Open in chat
              </Button>
            )}
            <Button variant="secondary" onClick={() => onPracticeAgain(selected.question)}>
              Practice this
            </Button>
            <Button variant="ghost" onClick={() => setSelectedId(null)}>
              Close
            </Button>
          </div>
        </div>
      )}

      <Section
        title="From chat"
        items={fromChat}
        selectedId={selectedId}
        onSelect={setSelectedId}
        empty="Questions you ask the tutor will land here after a reply."
      />
      <Section
        title="From practice"
        items={fromPractice}
        selectedId={selectedId}
        onSelect={setSelectedId}
        empty="Checked practice questions will land here."
        reviewSchedule={reviewSchedule}
      />
    </div>
  )
}
