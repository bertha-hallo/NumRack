/**
 * TopicPicker - Choose a main topic, then a subtopic or general on that topic
 */

import { useState } from 'react'
import Button from './Button'
import { MATH_TOPICS } from '../data/mathTopics'

const accentColors = {
  leaf: 'bg-leaf/10 border-leaf/30 hover:bg-leaf/20',
  blue: 'bg-sky/10 border-sky/30 hover:bg-sky/20',
  coral: 'bg-coral/10 border-coral/30 hover:bg-coral/20',
  lemon: 'bg-lemon/20 border-lemon/60 hover:bg-lemon/30',
}

const symbolStyles = {
  leaf: 'text-leaf',
  blue: 'text-sky',
  coral: 'text-coral',
  lemon: 'text-ink',
}

const generalButtonAccent = {
  leaf: 'border-leaf/40 bg-leaf/10 hover:bg-leaf/20 text-ink',
  blue: 'border-sky/40 bg-sky/10 hover:bg-sky/20 text-ink',
  coral: 'border-coral/40 bg-coral/10 hover:bg-coral/20 text-ink',
  lemon: 'border-lemon/70 bg-lemon/20 hover:bg-lemon/30 text-ink',
}

function TopicCard({ topic, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(topic)}
      className={`
        group relative w-full text-left p-4 sm:p-5 border rounded-xl
        transition-all duration-150 ease-out
        ${accentColors[topic.accent]}
      `}
    >
      <span
        className={`
          absolute right-4 top-1/2 -translate-y-1/2
          font-display text-6xl font-bold opacity-20
          transition-all duration-150 group-hover:opacity-30 group-hover:scale-110
          ${symbolStyles[topic.accent]}
        `}
        aria-hidden="true"
      >
        {topic.symbol}
        {topic.subscript && <sup className="text-3xl">{topic.subscript}</sup>}
      </span>

      <div className="relative z-10 pr-16">
        <h3 className="font-display font-bold text-lg text-ink mb-1">{topic.label}</h3>
        <p className="text-sm text-ink-soft">{topic.description}</p>
      </div>
    </button>
  )
}

function SubtopicPanel({ topic, onBack, onChoose }) {
  const generalClass = generalButtonAccent[topic.accent]

  return (
    <div className="space-y-4 animate-fade-in">
      <SubtopicPanelHeader topic={topic} onBack={onBack} />

      <p className="text-sm text-ink-soft">
        Choose a subtopic, or work on the whole topic in general.
      </p>

      <button
        type="button"
        onClick={() => onChoose({ topic: topic.label, subtopic: null })}
        className={`
          w-full text-left p-4 border-2 rounded-xl font-display font-semibold
          transition-colors duration-150
          ${generalClass}
        `}
      >
        General — all of {topic.label}
      </button>

      <SubtopicGrid
        topic={topic}
        onChoose={(subtopic) => onChoose({ topic: topic.label, subtopic })}
      />
    </div>
  )
}

function SubtopicPanelHeader({ topic, onBack }) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="shrink-0 text-sm font-semibold text-leaf-deep px-2.5 py-1.5 rounded-lg hover:bg-leaf/10"
      >
        ← All topics
      </button>
      <h3 className="font-display font-bold text-lg text-ink truncate">{topic.label}</h3>
    </div>
  )
}

function SubtopicGrid({ topic, onChoose }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 max-h-64 overflow-y-auto pr-1">
      {topic.subtopics.map((name) => (
        <li key={name}>
          <button
            type="button"
            onClick={() => onChoose(name)}
            className="
              w-full text-left px-4 py-3 text-base border border-graph rounded-lg
              bg-paper-raised text-ink
              hover:border-leaf hover:bg-lemon-wash transition-colors duration-150
            "
          >
            {name}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default function TopicPicker({ onSelectTopic, className = '' }) {
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [customTopic, setCustomTopic] = useState('')

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (customTopic.trim()) {
      onSelectTopic({ topic: customTopic.trim(), subtopic: null })
    }
  }

  const handleChoose = (selection) => {
    onSelectTopic(selection)
  }

  return (
    <div className={`space-y-3 py-4 ${className}`}>
      {selectedTopic ? (
        <SubtopicPanel
          topic={selectedTopic}
          onBack={() => setSelectedTopic(null)}
          onChoose={handleChoose}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {MATH_TOPICS.map((topic) => (
              <TopicCard key={topic.id} topic={topic} onClick={setSelectedTopic} />
            ))}
          </div>

          <div className="pt-3 border-t border-graph">
            <form onSubmit={handleCustomSubmit} className="flex gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  id="custom-topic"
                  placeholder="Another topic"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  aria-label="Another topic"
                  className="
                    w-full bg-paper-raised border border-graph rounded-lg px-4 py-2.5 text-ink
                    transition-colors duration-100
                    placeholder:text-ink-soft
                    focus:outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/25
                  "
                />
              </div>
              <Button type="submit" variant="primary" disabled={!customTopic.trim()}>
                Learn this
              </Button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}