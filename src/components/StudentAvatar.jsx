/**
 * Student companion bot: same screen-faced family as Penny,
 * rounder sky-blue head with highlighter antennae.
 */

const SIZE_CLASS = {
  20: 'w-5 h-5',
  28: 'w-7 h-7',
  32: 'w-8 h-8',
  36: 'w-9 h-9',
  40: 'w-10 h-10',
  44: 'w-11 h-11',
  48: 'w-12 h-12',
  56: 'w-14 h-14',
  72: 'w-[4.5rem] h-[4.5rem]',
}

const INK = '#16251C'
const SKY = '#1D4ED8'
const LEMON = '#F4D03F'
const FACE = '#FFFEF9'

export default function StudentAvatar({ name = '', size = 40, className = '' }) {
  const dim = SIZE_CLASS[size] || SIZE_CLASS[40]
  const label = (name || '').trim() || 'Student'

  return (
    <svg
      viewBox="0 0 48 48"
      className={`${dim} flex-shrink-0 ${className}`}
      aria-hidden="true"
      title={label}
    >
      <g fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round">
        <path d="M18 14 L14 5" />
        <path d="M30 14 L34 5" />
      </g>
      <circle cx="14" cy="4.4" r="3.1" fill={LEMON} />
      <circle cx="34" cy="4.4" r="3.1" fill={LEMON} />
      <circle cx="14" cy="4.4" r="1.15" fill={INK} />
      <circle cx="34" cy="4.4" r="1.15" fill={INK} />

      <circle cx="24" cy="28" r="16.5" fill={SKY} />
      <ellipse cx="24" cy="28.2" rx="12.2" ry="11.4" fill={FACE} />

      <g fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round">
        <path d="M16.2 26.2 Q19.6 22.4 23 26.2" />
        <path d="M25 26.2 Q28.4 22.4 31.8 26.2" />
      </g>
      <path
        d="M19.5 32.2 Q24 36.4 28.5 32.2"
        fill="none"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16.6" cy="33.6" r="1.9" fill="#E8674C" opacity="0.32" />
      <circle cx="31.4" cy="33.6" r="1.9" fill="#E8674C" opacity="0.32" />
    </svg>
  )
}
