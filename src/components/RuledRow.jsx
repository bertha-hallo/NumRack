/**
 * RuledRow - Full-width row with hairline border
 * Used for dashboard choices and practice questions
 */

export default function RuledRow({
  children,
  onClick,
  isButton = false,
  className = '',
  ...props
}) {
  const baseStyles = 'border-b border-graph py-4 transition-colors duration-100 w-full text-left'
  const hoverStyles = isButton ? 'hover:bg-lemon-wash cursor-pointer' : ''

  if (isButton) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseStyles} ${hoverStyles} ${className}`}
        {...props}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={`${baseStyles} ${className}`} {...props}>
      {children}
    </div>
  )
}
