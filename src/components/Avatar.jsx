/**
 * Avatar - Student tutor mascot with pencil (mood states)
 */

import MascotMark from './MascotMark'

export default function Avatar({ size = 44, mood = 'idle', className = '' }) {
  return (
    <MascotMark size={size} mood={mood} className={className} decorative />
  )
}