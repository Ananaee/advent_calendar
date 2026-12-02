import { Suspense, useEffect, useState } from 'react'
import { games } from './games'

interface Props {
  day: number
  previousScore?: number          // défini si le jour a déjà été joué
  onFinish: (day: number, score: number) => Promise<void> | void
  onClose: () => void
}

export default function GameModal({ day, previousScore, onFinish, onClose }: Props) {
  const Game = games[day]
  const [finalScore, setFinalScore] = useState<number | null>(null)
  const shownScore = previousScore ?? finalScore

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const handleFinish = async (score: number) => {
    setFinalScore(score)
    await onFinish(day, score)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Fermer">✕</button>
        <h2>Jour {day}</h2>

        {shownScore !== null && shownScore !== undefined ? (
          <div className="modal__result">
            <p>{finalScore !== null ? 'Partie terminée 🎉' : 'Tu as déjà joué ce jour-là 🎉'}</p>
            <p className="modal__score">{shownScore} points</p>
            <button onClick={onClose}>Retour au sapin</button>
          </div>
        ) : Game ? (
          <Suspense fallback={<p>Chargement du jeu…</p>}>
            <Game key={day} day={day} onFinish={handleFinish} />
          </Suspense>
        ) : (
          <p>Le jeu de ce jour arrive bientôt 🎁</p>
        )}
      </div>
    </div>
  )
}