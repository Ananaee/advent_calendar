// src/components/games/Day11Puzzle.tsx
import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import imagePuzzle from '../../assets/images/reunionIsland.jpg'

/* ───────── Réglages ───────── */

const IMAGE = imagePuzzle
const LIGNES = 4
const COLONNES = 4
const RATIO = 1 // largeur / hauteur de l'image (1 = carrée)
const SEED = 2026 // change ce nombre pour obtenir un autre mélange

// Score au temps (en secondes)
const TEMPS_PARFAIT = 90 // jusqu'à 1 min 30 : 100 points
const TEMPS_MAX = 600 // à 10 min : 0 point et fin de partie
const CLE_DEBUT = 'avent-day11-debut' // localStorage : heure de départ

const NB_PIECES = LIGNES * COLONNES
const IDENTITE = Array.from({ length: NB_PIECES }, (_, i) => i)

/** Score sur 100 selon le temps, arrondi au multiple de 5 */
function scoreTemps(secondes: number): number {
  if (secondes >= TEMPS_MAX) return 0
  if (secondes <= TEMPS_PARFAIT) return 100
  const ratio = (TEMPS_MAX - secondes) / (TEMPS_MAX - TEMPS_PARFAIT)
  return Math.round((ratio * 100) / 5) * 5
}

function formatTemps(secondes: number): string {
  const m = Math.floor(secondes / 60)
  const s = secondes % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function lireDebut(): number | null {
  try {
    const v = localStorage.getItem(CLE_DEBUT)
    return v ? Number(v) : null
  } catch {
    return null
  }
}

/* ───────── Mélange ───────── */

/** Générateur pseudo-aléatoire à graine : même graine = même mélange */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** ordre[position] = numéro de la pièce posée à cette position */
function melanger(): number[] {
  const rng = mulberry32(SEED)
  let ordre = [...IDENTITE]
  // On remélange tant que le résultat est déjà résolu
  while (ordre.every((p, i) => p === i)) {
    ordre = [...IDENTITE]
    for (let i = ordre.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[ordre[i], ordre[j]] = [ordre[j], ordre[i]]
    }
  }
  return ordre
}

/* ───────── Jeu ───────── */

function Jeu({
  debut: heureDebut,
  onFinish,
}: { debut: number } & Pick<GameProps, 'onFinish'>) {
  const [ordre, setOrdre] = useState<number[]>(melanger)
  const [selection, setSelection] = useState<number | null>(null)
  const [coups, setCoups] = useState(0)
  const [modele, setModele] = useState(false)
  const [termine, setTermine] = useState(false) // abandon ou temps écoulé
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const [tempsFinal, setTempsFinal] = useState<number | null>(null) // figé à la fin
  const envoye = useRef(false)

  const secondesEcoulees = () => Math.max(0, Math.floor((Date.now() - heureDebut) / 1000))
  const ecoule =
    tempsFinal ?? Math.min(TEMPS_MAX, Math.max(0, Math.floor((maintenant - heureDebut) / 1000)))

  const resolu = ordre.every((p, i) => p === i)
  const fini = resolu || termine
  const tempsDepasse = termine && tempsFinal !== null && tempsFinal >= TEMPS_MAX
  const score = resolu ? scoreTemps(tempsFinal ?? ecoule) : 0
  const ordreAffiche = fini ? IDENTITE : ordre // en fin de partie, on montre l'image complète

  // Le chrono tourne tant que la partie n'est pas finie
  useEffect(() => {
    if (tempsFinal !== null) return
    const id = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(id)
  }, [tempsFinal])

  // Temps écoulé : fin automatique, 0 point
  useEffect(() => {
    if (tempsFinal === null && ecoule >= TEMPS_MAX) {
      setSelection(null)
      setTermine(true)
      setTempsFinal(TEMPS_MAX)
    }
  }, [ecoule, tempsFinal])

  function toucher(position: number) {
    if (fini) return

    if (selection === null) {
      setSelection(position)
      return
    }
    if (selection === position) {
      setSelection(null)
      return
    }

    const nouveau = [...ordre]
    ;[nouveau[selection], nouveau[position]] = [nouveau[position], nouveau[selection]]
    setOrdre(nouveau)
    setSelection(null)
    setCoups((n) => n + 1)

    // Puzzle terminé : on fige le chrono
    if (nouveau.every((p, i) => p === i)) setTempsFinal(secondesEcoulees())
  }

  function abandonner() {
    if (!window.confirm('Abandonner donne 0 point. Continuer ?')) return
    setSelection(null)
    setTempsFinal(secondesEcoulees())
    setTermine(true)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Échanges : <strong>{coups}</strong> · ⏱{' '}
        <strong style={{ color: !fini && ecoule >= TEMPS_MAX - 60 ? 'crimson' : undefined }}>
          {formatTemps(ecoule)}
        </strong>
      </p>

      <p style={{ minHeight: '1.5em', margin: '0 0 0.6rem' }}>
        {selection !== null && !fini ? 'Touche la pièce avec laquelle l\'échanger.' : ''}
      </p>

      {/* Plateau (ou modèle) */}
      <div
        style={{
          width: 'min(100%, 420px)',
          aspectRatio: String(RATIO),
          margin: '0 auto',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${COLONNES}, 1fr)`,
            gridTemplateRows: `repeat(${LIGNES}, 1fr)`,
            gap: fini ? 0 : 2,
            width: '100%',
            height: '100%',
            background: '#333',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          {ordreAffiche.map((piece, position) => {
            const pl = Math.floor(piece / COLONNES)
            const pc = piece % COLONNES
            const estSel = selection === position

            return (
              <button
                key={position}
                onClick={() => toucher(position)}
                aria-label={`Pièce en position ${position + 1}`}
                style={{
                  padding: 0,
                  border: 'none',
                  borderRadius: 0,
                  cursor: fini ? 'default' : 'pointer',
                  backgroundImage: `url(${IMAGE})`,
                  backgroundSize: `${COLONNES * 100}% ${LIGNES * 100}%`,
                  backgroundPosition: `${(pc / (COLONNES - 1)) * 100}% ${(pl / (LIGNES - 1)) * 100}%`,
                  outline: estSel ? '4px solid gold' : 'none',
                  outlineOffset: -4,
                  filter: estSel ? 'brightness(1.15)' : 'none',
                }}
              />
            )
          })}
        </div>

        {/* Modèle par-dessus le plateau */}
        {modele && !fini && (
          <img
            src={IMAGE}
            alt="Modèle du puzzle"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: 8,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>

      {!fini ? (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setModele((m) => !m)}
            style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
          >
            {modele ? '🙈 Cacher le modèle' : '👁 Voir le modèle'}
          </button>
          <button onClick={abandonner} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
            Abandonner (0 point)
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          <p style={{ color: resolu ? 'green' : 'crimson', fontWeight: 'bold' }}>
            {resolu
              ? `Bravo, puzzle terminé en ${formatTemps(tempsFinal ?? ecoule)} !`
              : tempsDepasse
                ? 'Temps écoulé !'
                : 'Abandon : voici le puzzle complet.'}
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

/* ───────── Écran de règles ───────── */

function Regles({ onStart }: { onStart: () => void }) {
  return (
    <div style={{ textAlign: 'left' }}>
      <h3 style={{ textAlign: 'center' }}>Puzzle</h3>
      <ul>
        <li>
          Reconstitue l'image, découpée en <strong>{NB_PIECES} pièces</strong> mélangées.
        </li>
        <li>Touche une pièce, puis une seconde : elles échangent leur place.</li>
        <li>
          <strong>Les points dépendent de ta rapidité</strong> : 100 points si tu finis en moins de{' '}
          {formatTemps(TEMPS_PARFAIT)}, puis de moins en moins.
        </li>
        <li>
          Au bout de <strong>{TEMPS_MAX / 60} minutes</strong>, la partie s'arrête et tu obtiens 0
          point. Abandonner donne aussi 0 point.
        </li>
        <li>
          Le chrono démarre au clic sur « Commencer » et <strong>continue même si tu fermes cette
          fenêtre</strong>.
        </li>
      </ul>
      <div style={{ textAlign: 'center', marginTop: '1.2rem' }}>
        <button onClick={onStart} style={{ padding: '0.7rem 1.5rem', fontSize: '1rem', cursor: 'pointer' }}>
          ▶ Commencer
        </button>
      </div>
    </div>
  )
}

/* ───────── Composant du jour ───────── */

export default function Day16Puzzle({ onFinish }: GameProps) {
  const [debut, setDebut] = useState<number | null>(lireDebut) // reprise si déjà commencé

  function commencer() {
    const t = Date.now()
    try {
      localStorage.setItem(CLE_DEBUT, String(t))
    } catch {
      /* stockage indisponible : le chrono marche quand même, sans reprise */
    }
    setDebut(t)
  }

  if (debut === null) return <Regles onStart={commencer} />
  return <Jeu debut={debut} onFinish={onFinish} />
}