/**
 * Field component - Input and Textarea
 * With label and error states
 */

const fieldBase =
  'bg-paper-raised border rounded-lg px-4 py-3 text-ink w-full transition-colors duration-100 placeholder:text-ink-soft focus:outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/25'

export function Input({
  label,
  id,
  error,
  className = '',
  inputClassName = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-ink mb-2">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldBase} ${error ? 'border-coral' : 'border-graph'} ${inputClassName}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-coral">
          {error}
        </p>
      )}
    </div>
  )
}

export function Textarea({
  label,
  id,
  error,
  className = '',
  rows = 4,
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-ink mb-2">
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldBase} resize-y min-h-[8rem] ${error ? 'border-coral' : 'border-graph'}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-coral">
          {error}
        </p>
      )}
    </div>
  )
}
