// src/components/games/Day06Memory.tsx
import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'

const SYMBOLES = ['🎄', '🎅', '⛄', '🎁', '🔔', '⭐', '🦌', '🍪']
const PENALITE = 10 // points perdus par erreur

interface Carte {
  id: number
  symbole: string
}

function creerPlateau(): Carte[] {
  const cartes = [...SYMBOLES, ...SYMBOLES].map((symbole, id) => ({ id, symbole }))
  for (let i = cartes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cartes[i], cartes[j]] = [cartes[j], cartes[i]]
  }
  return cartes
}

export default function Day17Memory({ onFinish }: GameProps) {
  const [cartes] = useState<Carte[]>(creerPlateau)
  const [retournees, setRetournees] = useState<number[]>([]) // index des cartes visibles (0 à 2)
  const [trouvees, setTrouvees] = useState<string[]>([]) // symboles des paires trouvées
  const [erreurs, setErreurs] = useState(0)
  const envoye = useRef(false)

  const fini = trouvees.length === SYMBOLES.length
  const score = Math.max(0, 100 - erreurs * PENALITE)

  // Quand 2 cartes sont retournées : on vérifie après un court délai
  useEffect(() => {
    if (retournees.length !== 2) return
    const [a, b] = retournees
    const paire = cartes[a].symbole === cartes[b].symbole

    const timer = setTimeout(
      () => {
        if (paire) setTrouvees((t) => [...t, cartes[a].symbole])
        else setErreurs((e) => e + 1)
        setRetournees([])
      },
      paire ? 400 : 900,
    )
    return () => clearTimeout(timer)
  }, [retournees, cartes])

  function retourner(index: number) {
    if (retournees.length >= 2) return // on attend la vérification
    if (retournees.includes(index)) return
    if (trouvees.includes(cartes[index].symbole)) return
    setRetournees((r) => [...r, index])
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Paires trouvées : <strong>{trouvees.length}</strong> / {SYMBOLES.length} · Erreurs :{' '}
        <strong>{erreurs}</strong>
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
          maxWidth: 340,
          margin: '1rem auto',
        }}
      >
        {cartes.map((carte, index) => {
          const estTrouvee = trouvees.includes(carte.symbole)
          const estVisible = estTrouvee || retournees.includes(index)

          return (
            <button
              key={carte.id}
              onClick={() => retourner(index)}
              disabled={estVisible}
              aria-label={estVisible ? carte.symbole : 'Carte cachée'}
              style={{
                aspectRatio: '1',
                fontSize: '1.8rem',
                borderRadius: 8,
                border: '1px solid #ccc',
                cursor: estVisible ? 'default' : 'pointer',
                color: estVisible ? '#222' : '#fff',
                backgroundColor: estTrouvee ? '#c8e6c9' : estVisible ? '#fff' : '#1b5e20',
              }}
            >
              {estVisible ? carte.symbole : '?'}
            </button>
          )
        })}
      </div>

      {fini && (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ color: 'green', fontWeight: 'bold' }}>
            Bravo ! Toutes les paires trouvées avec {erreurs} erreur{erreurs > 1 ? 's' : ''} !
          </p>
          <p style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score} points</p>
          <button onClick={valider} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
            Valider mon score
          </button>
        </div>
      )}
    </div>
  )
}