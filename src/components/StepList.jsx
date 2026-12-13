/**
 * StepList - Numbered list with Bitter numerals
 * For displaying step-by-step explanations
 */

export default function StepList({ steps, className = '' }) {
  if (!steps || steps.length === 0) return null

  return (
    <ol className={`space-y-3 ${className}`}>
      {steps.map((step, index) => (
        <li key={index} className="flex gap-3">
          <span className="font-display font-semibold text-leaf-deep tabular-nums min-w-[20px]">
            {index + 1}
          </span>
          <span className="flex-1">{step}</span>
        </li>
      ))}
    </ol>
  )
}
