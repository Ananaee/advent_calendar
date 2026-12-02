// src/components/games/DayXXCadeaux.tsx

import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'

import cadeauImg from '../../assets/images/gift.png'
import recompenseImg from '../../assets/images/spotify.png'

/* ───────── Configuration ───────── */

const LIEN_SURPRISE = 'https://open.spotify.com/playlist/1hONmKR64W02bGGDjLH75T?si=kAgRVTbLQlmUCWCPAgvSJQ&utm_source=native-share-menu&pi=B3GqZXzqQnu8U'

const DUREE_MELANGE = 2500

/* ───────── Composant ───────── */

export default function Day11Playlist({ onFinish }: GameProps) {

  const [melange, setMelange] = useState(true)
  const [gagnant, setGagnant] = useState(() => Math.floor(Math.random() * 3))
  const [selection, setSelection] = useState<number | null>(null)

  const envoye = useRef(false)

  // Animation au lancement
  useEffect(() => {
    const timer = setTimeout(() => {
      setMelange(false)
    }, DUREE_MELANGE)

    return () => clearTimeout(timer)
  }, [])

  // Choix d'un cadeau
  function choisirCadeau(index: number) {
    if (melange || selection !== null) return

    setSelection(index)

    // Bonne réponse
    if (index === gagnant) {
      if (!envoye.current) {
        envoye.current = true
        // onFinish(100)
      }
    }
  }

  // Réessayer
  function reessayer() {
    setSelection(null)
    setMelange(true)
    setGagnant(Math.floor(Math.random() * 3))

    setTimeout(() => {
      setMelange(false)
    }, DUREE_MELANGE)
  }

  return (
    <div className="cadeaux-game">

      <style>{`

        .cadeaux-game {
          text-align: center;
          padding: 1.5rem 1rem;
          color: inherit;
        }

        .cadeaux-game h2 {
          margin-bottom: 0.5rem;
        }

        .cadeaux-description {
          margin-bottom: 2rem;
        }

        /* Les trois cadeaux */

        .cadeaux-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1.5rem;
          margin: 2rem auto;
        }

        .cadeau-btn {
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          transition: transform 0.25s ease;
        }

        .cadeau-btn img {
          width: 120px;
          height: 120px;
          object-fit: contain;
          filter: drop-shadow(0 5px 5px rgba(0,0,0,0.2));
        }

        .cadeau-btn:hover:not(:disabled) {
          transform: scale(1.12) translateY(-8px);
        }

        .cadeau-btn:disabled {
          cursor: default;
        }

        /* Animation de mélange */

        .cadeau-btn.melange-1 {
          animation: cadeau1 0.8s ease-in-out infinite;
        }

        .cadeau-btn.melange-2 {
          animation: cadeau2 0.8s ease-in-out infinite;
        }

        .cadeau-btn.melange-3 {
          animation: cadeau3 0.8s ease-in-out infinite;
        }

        @keyframes cadeau1 {
          0%, 100% { transform: translateX(0) rotate(0); }
          50% { transform: translateX(100px) rotate(15deg); }
        }

        @keyframes cadeau2 {
          0%, 100% { transform: translateX(0) rotate(0); }
          50% { transform: translateY(-35px) rotate(-15deg); }
        }

        @keyframes cadeau3 {
          0%, 100% { transform: translateX(0) rotate(0); }
          50% { transform: translateX(-100px) rotate(15deg); }
        }

        /* Messages */

        .cadeaux-message {
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: 12px;
          animation: apparition 0.3s ease;
        }

        .cadeaux-erreur {
          background: #fff0e8;
          color: #a33b25;
        }

        .cadeaux-victoire {
          background: #edf8ed;
          color: #245c35;
        }

        @keyframes apparition {
          from {
            opacity: 0;
            transform: scale(0.9);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* Image récompense */

        .cadeaux-recompense {
          width: 100%;
          max-width: 250px;
          max-height: 220px;
          object-fit: contain;
          margin: 1rem auto;
          display: block;
          border-radius: 12px;
        }

        /* Boutons */

        .cadeaux-action {
          display: inline-block;
          padding: 0.7rem 1.4rem;
          border: none;
          border-radius: 8px;
          background: #a52e32;
          color: white;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          margin-top: 0.5rem;
        }

        .cadeaux-action:hover {
          background: #812126;
        }

        @media (max-width: 500px) {
          .cadeaux-container {
            gap: 0.3rem;
          }

          .cadeau-btn img {
            width: 95px;
            height: 95px;
          }
        }

      `}</style>


      {/* ───────── Introduction ───────── */}

      <h2>🎄 Le jeu des cadeaux ! 🎁</h2>

      <p className="cadeaux-description">
        Trois cadeaux se présentent à toi...
        <br />
        Mais un seul cache une surprise !
        <br />
        Sauras-tu trouver lequel ?
      </p>


      {/* ───────── Cadeaux ───────── */}

      <div className="cadeaux-container">

        {[0, 1, 2].map((index) => (

          <button
            key={index}
            className={`
              cadeau-btn
              ${melange ? `melange-${index + 1}` : ''}
            `}
            onClick={() => choisirCadeau(index)}
            disabled={melange || selection !== null}
            aria-label={`Choisir le cadeau ${index + 1}`}
          >

            <img
              src={cadeauImg}
              alt="Cadeau de Noël"
            />

          </button>

        ))}

      </div>


      {/* ───────── Mélange ───────── */}

      {melange && (
        <p>
          ✨ Mélange des cadeaux... ✨
        </p>
      )}

      {!melange && selection === null && (
        <p>
          🎁 À toi de jouer !
        </p>
      )}


      {/* ───────── Mauvaise réponse ───────── */}

      {selection !== null && selection !== gagnant && (

        <div className="cadeaux-message cadeaux-erreur">

          <h3>🎅 Oh non !</h3>

          <p>
            Réessaie encore ! 
            Ce n'est pas le bon cadeau...
          </p>

          <button
            className="cadeaux-action"
            onClick={() => setSelection(null)}
          >
            Réessayer
          </button>

        </div>

      )}


      {/* ───────── Bonne réponse ───────── */}

      {selection !== null && selection === gagnant && (

        <div><div className="cadeaux-message cadeaux-victoire">

          <h3>🎉 BRAVO ! 🎉</h3>

          <p>
            Tu as trouvé le bon cadeau !
            Voici ta surprise !
          </p>

          <img
            src={recompenseImg}
            alt="Ta surprise de Noël"
            className="cadeaux-recompense"
          />

          <a
            href={LIEN_SURPRISE}
            target="_blank"
            rel="noopener noreferrer"
            className="cadeaux-action"
          >
            🎁 Découvrir la playlist !
          </a>

        </div>

        <button
            className="exit"
            onClick={() => onFinish(100)}
          >
            J'ai vu la playlist
          </button>
          </div>

      )}

    </div>
  )
}