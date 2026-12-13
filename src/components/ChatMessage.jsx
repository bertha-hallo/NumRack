/**
 * ChatMessage - Student and tutor message bubbles
 * Tutor text: safe markdown + KaTeX (no raw HTML)
 */

import { useState } from 'react'
import Avatar from './Avatar'
import StudentAvatar from './StudentAvatar'
import { parseText } from '../lib/text'
import { MathView, RenderContent } from './MathText'

const HEADING_CLASS = {
  1: 'font-display font-bold text-xl text-ink mt-3 mb-2',
  2: 'font-display font-bold text-lg text-ink mt-3 mb-2',
  3: 'font-display font-semibold text-base text-ink mt-3 mb-1',
}

function RenderElements({ elements }) {
  return elements.map((element, index) => {
    if (element.type === 'display-math') {
      return <MathView key={index} tex={element.tex} display />
    }

    if (element.type === 'hr') {
      return <hr key={index} className="tutor-hr" />
    }

    if (element.type === 'heading') {
      const Tag = element.level === 1 ? 'h3' : element.level === 2 ? 'h4' : 'h5'
      return (
        <Tag key={index} className={HEADING_CLASS[element.level] || HEADING_CLASS[3]}>
          <RenderContent content={element.content} />
        </Tag>
      )
    }

    if (element.type === 'list') {
      return (
        <ol key={index} className="tutor-steps">
          {element.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <span className="step-no" aria-hidden="true">{item.number}</span>
              <RenderContent content={item.content} />
            </li>
          ))}
        </ol>
      )
    }

    if (element.type === 'ul') {
      return (
        <ul key={index} className="tutor-ul">
          {element.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <RenderContent content={item.content} />
            </li>
          ))}
        </ul>
      )
    }

    if (element.type === 'break') {
      return <div key={index} className="h-3" />
    }

    return (
      <p key={index} className="my-2">
        <RenderContent content={element.content} />
      </p>
    )
  })
}

function formatTime(at) {
  if (!at) return ''
  try {
    return new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  } catch {
    return ''
  }
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable; nothing to do */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink px-2 py-1 -ml-2 rounded-md hover:bg-graph/60 transition-colors"
    >
      <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {copied ? (
          <path d="M4 10.5l4 4 8-9" />
        ) : (
          <>
            <rect x="7" y="7" width="9" height="10" rx="2" />
            <path d="M13 7V5a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2h2" />
          </>
        )}
      </svg>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

export default function ChatMessage({
  role,
  text,
  at,
  failed = false,
  onRetry,
  avatarMood = 'idle',
  studentName = '',
  className = '',
}) {
  const isStudent = role === 'student'
  const elements = isStudent ? null : parseText(text)
  const time = formatTime(at)

  if (isStudent) {
    return (
      <div className={`flex justify-end gap-2.5 sm:gap-3 ${className}`}>
        <div className="max-w-[88%] sm:max-w-[80%] md:max-w-[70%] flex flex-col items-end">
          <div className="bg-leaf text-on-leaf rounded-2xl rounded-br-md px-4 py-2.5">
            <p className="whitespace-pre-wrap break-words">{text}</p>
          </div>
          {failed ? (
            <div className="flex items-center justify-end gap-2 mt-1 text-sm text-coral font-medium" role="status">
              <span>Not sent.</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="underline hover:no-underline rounded"
                >
                  Try again
                </button>
              )}
            </div>
          ) : (
            time && <span className="mt-1 text-xs text-ink-soft">{time}</span>
          )}
        </div>
        <StudentAvatar name={studentName} size={32} className="mt-0.5" />
      </div>
    )
  }

  return (
    <div className={`flex gap-2.5 sm:gap-3 ${className}`}>
      <Avatar size={32} mood={avatarMood} className="mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-ink-soft mb-1">
          <span className="font-semibold text-ink">MathMate</span>
          {time && <span>, {time}</span>}
        </p>
        <div className="tutor-text bg-paper-raised border border-graph rounded-2xl rounded-tl-md pl-3.5 pr-3.5 sm:pl-5 sm:pr-5 py-3">
          <RenderElements elements={elements} />
        </div>
        <div className="mt-1.5">
          <CopyButton text={text} />
        </div>
      </div>
    </div>
  )
}
