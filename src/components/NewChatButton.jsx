/**
 * Control to start a fresh tutoring conversation
 */

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function NewChatButton({ onClick, className = '', compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold
        text-sm rounded-lg transition-colors duration-100
        bg-leaf text-on-leaf hover:bg-leaf-deep active:bg-leaf-deep
        focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper
        ${compact ? 'px-3 py-2' : 'w-full px-4 py-2.5'}
        ${className}
      `}
    >
      <PlusIcon />
      <span>New chat</span>
    </button>
  )
}
