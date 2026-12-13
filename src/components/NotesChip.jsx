/**
 * NotesChip - Shows when notes are active
 * Lemon highlighter chip indicating notes context is being used
 */

export default function NotesChip({ fileName, className = '' }) {
  return (
    <span
      title={fileName || 'Using your notes'}
      className={`inline-flex items-center gap-1.5 bg-lemon-wash text-ink text-sm font-medium px-2.5 py-1 rounded-full ${className}`}
    >
      <svg
        className="w-4 h-4 text-leaf-deep"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
          clipRule="evenodd"
        />
      </svg>
      Using your notes
    </span>
  )
}
