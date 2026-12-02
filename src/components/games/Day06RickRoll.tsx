// src/components/games/Day20Cadeaux.tsx
import { useRef, useState } from 'react'
import type { GameProps } from './types'
import giftImg from '../../assets/images/gift.png'

/* ───────── Réglages : à personnaliser ───────── */

const VIDEO_ID = 'dQw4w9WgXcQ' // l'identifiant de 11 caractères de ta vidéo
const DEBUT: number | undefined = undefined // seconde de départ (optionnel)
const FIN: number | undefined = undefined // seconde de fin (optionnel)

const TITRE = 'Choisis un cadeau !'
const MESSAGES_VIDES = [
  'Oh non, ce cadeau est vide… Essaie un autre !',
  'Raté, rien là-dedans ! Il reste un cadeau…',
]
const SCORE_PAR_CADEAU_VIDE = 0 // points retirés par cadeau vide ouvert (0 = score fixe de 100)

const NB_CADEAUX = 3


function urlVideo(): string {
  const params = new URLSearchParams({ rel: '0', playsinline: '1', autoplay: '1' })
  if (DEBUT !== undefined) params.set('start', String(DEBUT))
  if (FIN !== undefined) params.set('end', String(FIN))
  return `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?${params.toString()}`
}

/* ───────── Composant ───────── */

export default function Day06RickRoll({ onFinish }: GameProps) {
  // Position du cadeau gagnant, tirée une seule fois
  const [gagnant] = useState(() => Math.floor(Math.random() * NB_CADEAUX))
  const [ouverts, setOuverts] = useState<number[]>([])
  const envoye = useRef(false)

  const trouve = ouverts.includes(gagnant)
  const videsOuverts = ouverts.filter((i) => i !== gagnant).length
  const score = Math.max(0, 100 - videsOuverts * SCORE_PAR_CADEAU_VIDE)
  const dernierVide = !trouve && ouverts.length > 0

  function ouvrir(index: number) {
    if (trouve || ouverts.includes(index)) return
    setOuverts((o) => [...o, index])
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  // Vidéo trouvée
  if (trouve) {
    return (
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>🎉 Tu as trouvé le bon cadeau !</p>

        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            margin: '0.8rem 0 1rem',
            borderRadius: 12,
            overflow: 'hidden',
            background: '#000',
          }}
        >
          <iframe
            src={urlVideo()}
            title="Vidéo cachée dans le cadeau"
            allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        </div>

        <p style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score} points</p>
        <button onClick={valider} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
          J'ai vu la vidéo ✓
        </button>
        <p style={{ fontSize: '0.85rem' }}>
          Regarde la vidéo avant de valider : cette fenêtre se fermera ensuite.
        </p>
      </div>
    )
  }

  // Choix des cadeaux
  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{TITRE}</p>
      <p style={{ marginTop: 0 }}>Un seul cache une surprise…</p>

      <div
        style={{
          display: 'flex',
          gap: 12,
          justifyContent: 'center',
          margin: '1.5rem 0',
        }}
      >
        {Array.from({ length: NB_CADEAUX }, (_, i) => {
          const vide = ouverts.includes(i)
          

          return (
            <button
              key={i}
              onClick={() => ouvrir(i)}
              disabled={vide}
              aria-label={vide ? `Cadeau ${i + 1} (vide)` : `Ouvrir le cadeau ${i + 1}`}
              style={{
                position: 'relative',
                width: 'min(28%, 120px)',
                aspectRatio: '1',
                padding: 6,
                borderRadius: 12,
                border: `3px solid #ffc1bd`,
                background: vide ? '#ffc1bd' : '#ffc1bd',
                cursor: vide ? 'default' : 'pointer',
              }}
            >
              <img
                src={giftImg}
                alt=""
                draggable={false}
                style={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: vide ? 'grayscale(1)' : 'none',
                  opacity: vide ? 0.35 : 1,
                }}
              />
              {vide && (
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '2rem',
                  }}
                >
                  💨
                </span>
              )}
            </button>
          )
        })}
      </div>

      {dernierVide && (
        <p style={{ color: 'crimson', fontWeight: 'bold' }}>
          {MESSAGES_VIDES[(videsOuverts - 1) % MESSAGES_VIDES.length]}
        </p>
      )}
    </div>
  )
}