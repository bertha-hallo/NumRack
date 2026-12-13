/**
 * LemonMark - Inline text with highlighter wash
 * Use sparingly - once per screen at most
 */

export default function LemonMark({ children, className = '' }) {
  return (
    <span className={`bg-lemon-wash px-1 ${className}`}>
      {children}
    </span>
  )
}
