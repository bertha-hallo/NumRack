/**
 * MathMate mascot: "Penny", a friendly screen-faced tutor with a pencil
 * tucked behind. Used in the logo, favicon and Avatar. Moods: idle, thinking, happy.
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

function Eyes({ mood }) {
  if (mood === 'happy') {
    return (
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round">
        <path d="M14.5 26 Q18 21.5 21.5 26" />
        <path d="M26.5 26 Q30 21.5 33.5 26" />
      </g>
    )
  }
  const shift = mood === 'thinking' ? { x: 1.2, y: -1.4 } : { x: 0, y: 0 }
  return (
    <g>
      <ellipse cx="18" cy="25" rx="3.6" ry="4.2" fill="#fff" />
      <ellipse cx="30" cy="25" rx="3.6" ry="4.2" fill="#fff" />
      <circle cx={18.4 + shift.x} cy={25.4 + shift.y} r="2.1" fill={INK} />
      <circle cx={30.4 + shift.x} cy={25.4 + shift.y} r="2.1" fill={INK} />
      <circle cx={19 + shift.x} cy={24.4 + shift.y} r="0.7" fill="#fff" />
      <circle cx={31 + shift.x} cy={24.4 + shift.y} r="0.7" fill="#fff" />
      {mood === 'thinking' && (
        <path d="M26.5 18.8 Q30 17 33.5 19" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      )}
    </g>
  )
}

function Mouth({ mood }) {
  if (mood === 'happy') {
    return <path d="M17.5 31.5 Q24 39 30.5 31.5 Z" fill={INK} strokeLinejoin="round" stroke={INK} strokeWidth="1.2" />
  }
  if (mood === 'thinking') {
    return <path d="M20.5 33.5 H27.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
  }
  return <path d="M19 32.5 Q24 36.5 29 32.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
}

export default function MascotMark({
  size = 44,
  mood = 'idle',
  className = '',
  title = 'MathMate',
  decorative = false,
}) {
  const dim = SIZE_CLASS[size] || SIZE_CLASS[44]

  return (
    <svg
      viewBox="0 0 48 48"
      className={`${dim} flex-shrink-0 ${className}`}
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': title })}
    >
      {/* pencil tucked behind the head */}
      <g transform="rotate(16 37 9)">
        <rect x="34" y="1" width="6" height="14" rx="1.2" fill="#F4D03F" />
        <rect x="34" y="1" width="6" height="3.4" rx="1.2" fill="#E8674C" />
        <rect x="34" y="4.4" width="6" height="1.4" fill="#C9CDC6" />
        <path d="M34 15 L37 21 L40 15 Z" fill="#E9C9A0" />
        <path d="M36 18.6 L37 21 L38 18.6 Z" fill={INK} />
      </g>
      {/* head */}
      <rect x="4" y="10" width="40" height="35" rx="13" fill="rgb(var(--c-leaf))" />
      {/* face plate */}
      <rect x="8.5" y="14.5" width="31" height="26" rx="9.5" fill="#FFFEF9" />
      <circle cx="13.2" cy="32.2" r="2.4" fill="#E8674C" opacity="0.28" />
      <circle cx="34.8" cy="32.2" r="2.4" fill="#E8674C" opacity="0.28" />
      <Eyes mood={mood} />
      <Mouth mood={mood} />
    </svg>
  )
}
