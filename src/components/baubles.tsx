import { useState } from 'react'

export type BaubleState = 'locked' | 'available' | 'done'

interface Props {
  day: number
  x: number
  y: number
  size: number
  image: string
  state: BaubleState
  isToday: boolean
  onClick: () => void
}

export default function Bauble({ day, x, y, size, image, state, isToday, onClick }: Props) {
  const [shake, setShake] = useState(false)

  const handleClick = () => {
    if (state === 'locked') setShake(true)
    onClick()
  }

  const classes = [
    'bauble',
    `bauble--${state}`,
    isToday && 'bauble--today',
    shake && 'bauble--shake',
  ].filter(Boolean).join(' ')

  return (
    <button
      className={classes}
      style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }}
      onClick={handleClick}
      onAnimationEnd={() => setShake(false)}
      aria-label={`Case du ${day} décembre${state === 'locked' ? ' (verrouillée)' : ''}`}
    >
      <img src={image} alt="" draggable={false} />
      <span className="bauble__number">{day}</span>
    </button>
  )
}