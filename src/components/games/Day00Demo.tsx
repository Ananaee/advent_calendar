import type { GameProps } from './types'

export default function Day00Demo({ day, onFinish }: GameProps) {
  return (
    <div>
      <p>Jeu du jour {day} (démo)</p>
      <button onClick={() => onFinish(Math.floor(Math.random() * 101))}>
        Terminer la partie
      </button>
    </div>
  )
}