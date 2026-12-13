/**
 * MathText - Safe inline rendering of text containing $math$ and **bold**.
 * Shared by tutor messages and practice questions (no raw HTML).
 */

import katex from 'katex'
import 'katex/dist/katex.min.css'
import { parseLine } from '../lib/text'

export function MathView({ tex, display = false }) {
  let html = ''
  try {
    html = katex.renderToString(tex, {
      displayMode: display,
      throwOnError: false,
      trust: false,
      strict: 'ignore',
    })
  } catch {
    html = ''
  }

  if (!html) {
    return <span>{display ? `$$${tex}$$` : `$${tex}$`}</span>
  }

  return (
    <span
      className={display ? 'tutor-math-block' : 'tutor-math-inline'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export function RenderContent({ content }) {
  return content.map((part) => {
    if (part.type === 'bold') {
      return <strong key={part.key} className="font-semibold">{part.content}</strong>
    }
    if (part.type === 'math') {
      return <MathView key={part.key} tex={part.tex} />
    }
    return <span key={part.key}>{part.content}</span>
  })
}

export default function MathText({ text, className = '' }) {
  if (!text) return null
  return (
    <span className={`tutor-text ${className}`}>
      <RenderContent content={parseLine(String(text))} />
    </span>
  )
}
