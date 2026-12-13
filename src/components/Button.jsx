/**
 * Button component
 * Primary, secondary and ghost variants
 */

export default function Button({
  children,
  variant = 'primary',
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-colors duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed'

  const variants = {
    primary:
      'bg-leaf text-on-leaf px-5 py-2.5 hover:bg-leaf-deep active:bg-leaf-deep disabled:bg-leaf/45',
    secondary:
      'bg-paper-raised border border-graph text-ink px-4 py-2 hover:bg-lemon-wash hover:border-leaf/40 active:bg-lemon-wash disabled:opacity-50',
    ghost:
      'text-leaf-deep hover:bg-leaf/10 px-3 py-1.5 disabled:opacity-50',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
