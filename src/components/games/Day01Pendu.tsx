// src/components/games/Day02Pendu.tsx
import { useRef, useState } from 'react'
import type { GameProps } from './types'

const MOTS = ['SAPIN', 'REUNION', 'FLAMBOYANT', 'AUSTRALE', 'OCEAN', 'SAMOUSSA']
const MAX_ERREURS = 10
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

// Index = nombre d'erreurs. 10 erreurs = perdu = 0 point.
const SCORES = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]

function choisirMot(): string {
  return MOTS[Math.floor(Math.random() * MOTS.length)]
}

export default function Day01Pendu({ onFinish }: GameProps) {
  const [motSecret] = useState<string>(choisirMot)
  const [lettresJouees, setLettresJouees] = useState<string[]>([])
  const envoye = useRef(false)

  const erreurs = lettresJouees.filter((l) => !motSecret.includes(l)).length
  const estGagne = motSecret.split('').every((l) => lettresJouees.includes(l))
  const estPerdu = erreurs >= MAX_ERREURS
  const partieFinie = estGagne || estPerdu
  const score = estPerdu ? 0 : SCORES[erreurs]

  function jouerLettre(lettre: string) {
    if (partieFinie || lettresJouees.includes(lettre)) return
    setLettresJouees((prev) => [...prev, lettre])
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Erreurs : <strong>{erreurs}</strong> / {MAX_ERREURS}
      </p>

      <div style={{ fontSize: '2rem', letterSpacing: '0.5rem', margin: '1.5rem 0' }}>
        {motSecret.split('').map((lettre, index) => (
          <span key={index}>
            {lettresJouees.includes(lettre) || estPerdu ? lettre : '_'}
          </span>
        ))}
      </div>

      {estGagne && (
        <p style={{ color: 'green', fontWeight: 'bold' }}>
          Bravo, tu as gagné avec {erreurs} erreur{erreurs > 1 ? 's' : ''} !
        </p>
      )}
      {estPerdu && (
        <p style={{ color: 'red', fontWeight: 'bold' }}>
          Perdu ! Le mot était : {motSecret}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          justifyContent: 'center',
          marginTop: '1rem',
        }}
      >
        {ALPHABET.map((lettre) => {
          const dejaJouee = lettresJouees.includes(lettre)
          const estBonne = motSecret.includes(lettre)

          return (
            <button
              key={lettre}
              onClick={() => jouerLettre(lettre)}
              disabled={dejaJouee || partieFinie}
              style={{
                width: 38,
                height: 38,
                fontWeight: 'bold',
                color: '#222',
                cursor: dejaJouee || partieFinie ? 'not-allowed' : 'pointer',
                backgroundColor: dejaJouee ? (estBonne ? '#c8e6c9' : '#ffcdd2') : '#f0f0f0',
              }}
            >
              {lettre}
            </button>
          )
        })}
      </div>

      {partieFinie && (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score} points</p>
          <button onClick={valider} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
            Valider mon score
          </button>
        </div>
      )}
    </div>
  )
}