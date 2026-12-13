/**
 * ErrorNote - Inline error message with retry action
 * Red-pen: coral on coral-wash
 */

import Button from './Button'

export default function ErrorNote({ message, onRetry, className = '' }) {
  return (
    <div
      role="alert"
      className={`bg-coral-wash border border-coral/30 rounded-lg px-4 py-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        <svg
          className="w-5 h-5 text-coral flex-shrink-0 mt-0.5"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        <div className="flex-1 min-w-0">
          <p className="text-coral font-medium">{message}</p>
          {onRetry && (
            <Button
              variant="ghost"
              onClick={onRetry}
              className="mt-1 -ml-3 text-coral hover:bg-coral/10"
            >
              Try again
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
