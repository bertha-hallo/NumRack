/**
 * Brand lockup: mascot + MathMate wordmark
 */

import MascotMark from './MascotMark'

const SIZES = {
  sm: { mark: 28, title: 'text-xl' },
  md: { mark: 36, title: 'text-2xl' },
  lg: { mark: 48, title: 'text-3xl md:text-4xl' },
}

export default function MathMateLogo({
  size = 'sm',
  showTagline = false,
  className = '',
  taglineClassName = '',
  onClick,
}) {
  const { mark, title } = SIZES[size] || SIZES.sm
  const lockup = (
    <div className="flex items-center gap-2.5">
      <MascotMark size={mark} mood="idle" title="MathMate" />
      <span className={`font-display font-bold text-ink leading-none tracking-tight ${title}`}>
        MathMate
      </span>
    </div>
  )

  return (
    <div className={`flex flex-col gap-0.5 ${className}`}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="text-left rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf"
          aria-label="Go to home"
        >
          {lockup}
        </button>
      ) : (
        lockup
      )}
      {showTagline && (
        <p className={`text-ink-soft text-sm mt-0.5 ${taglineClassName}`}>
          Your personal mathematics tutor
        </p>
      )}
    </div>
  )
}