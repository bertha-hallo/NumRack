/**
 * ChatActions - Next steps under a teaching reply, only when they apply
 */

import Button from './Button'

const LABELS = {
  nextHint: 'Next hint',
  showFullMethod: 'Show full method',
  practice: 'Practice this',
  explainAgain: 'Explain again',
  anotherExample: 'Another example',
}

export default function ChatActions({
  actions = [],
  onPractice,
  onExplainAgain,
  onAnotherExample,
  onNextHint,
  onShowFullMethod,
  disabled = false,
  className = '',
}) {
  if (!actions.length) return null

  const handlers = {
    nextHint: onNextHint,
    showFullMethod: onShowFullMethod,
    practice: onPractice,
    explainAgain: onExplainAgain,
    anotherExample: onAnotherExample,
  }

  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="group" aria-label="What next?">
      {actions.map((key) => (
        <Button key={key} variant="secondary" onClick={handlers[key]} disabled={disabled}>
          {LABELS[key]}
        </Button>
      ))}
    </div>
  )
}
