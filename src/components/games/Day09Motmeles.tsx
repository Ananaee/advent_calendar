// src/components/games/Day10MotsMeles.tsx
import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'

/* ───────── Données : à personnaliser ───────── */

// MAJUSCULES, sans accents, sans espace ni tiret
const MOTS = [
  'REVEILLON', 'COMBAVA', 'PETARD', 'TRADITION', 'NOEL',
  'ANANAS', 'BOUCHON', 'SARCIVE', 'CIVET', 'SEGA',
  'DIEGO', 'CHAMPAGNE', 'GUIRLANDE', 'CADEAU', 'NEIGE',
  'LOULOU', 'KALIPSAU', 'COOKIE', 'PAPILLOTE', 'CRECHE',
]

const SEED = 2026 // change ce nombre pour obtenir une autre disposition
const TAILLE = 15 // grille TAILLE × TAILLE
const TAILLE_CASE = 26
const SENS_INVERSE = true // false = mots uniquement de gauche à droite / de haut en bas

// Score au temps (en secondes)
const TEMPS_PARFAIT = 120 // jusqu'à 2 min : 100 points
const TEMPS_MAX = 600 // à 10 min : 0 point et fin de partie
const CLE_DEBUT = 'avent-day10-debut' // localStorage : heure de départ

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

/* ───────── Génération de la grille ───────── */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const DIRECTIONS: [number, number][] = [
  [0, 1], [1, 0], [1, 1], [-1, 1], // normales
  ...(SENS_INVERSE ? ([[0, -1], [-1, 0], [-1, -1], [1, -1]] as [number, number][]) : []),
]

interface Placement {
  mot: string
  row: number
  col: number
  dr: number
  dc: number
}
interface Grille {
  lettres: string[][]
  placements: Placement[]
}

const key = (r: number, c: number) => `${r},${c}`

/** Générateur pseudo-aléatoire à graine : même graine = même grille */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function tenter(rng: () => number): Grille | null {
  const lettres: string[][] = Array.from({ length: TAILLE }, () => Array<string>(TAILLE).fill(''))
  const placements: Placement[] = []
  const ordre = [...MOTS].sort((a, b) => b.length - a.length) // les plus longs d'abord

  for (const mot of ordre) {
    let place = false
    for (let essai = 0; essai < 300 && !place; essai++) {
      const [dr, dc] = DIRECTIONS[Math.floor(rng() * DIRECTIONS.length)]
      const row = Math.floor(rng() * TAILLE)
      const col = Math.floor(rng() * TAILLE)
      const finR = row + dr * (mot.length - 1)
      const finC = col + dc * (mot.length - 1)
      if (finR < 0 || finR >= TAILLE || finC < 0 || finC >= TAILLE) continue

      let ok = true
      for (let i = 0; i < mot.length; i++) {
        const l = lettres[row + dr * i][col + dc * i]
        if (l && l !== mot[i]) {
          ok = false
          break
        }
      }
      if (!ok) continue

      for (let i = 0; i < mot.length; i++) lettres[row + dr * i][col + dc * i] = mot[i]
      placements.push({ mot, row, col, dr, dc })
      place = true
    }
    if (!place) return null
  }

  // Remplissage des cases libres
  for (let r = 0; r < TAILLE; r++) {
    for (let c = 0; c < TAILLE; c++) {
      if (!lettres[r][c]) lettres[r][c] = ALPHABET[Math.floor(rng() * ALPHABET.length)]
    }
  }
  return { lettres, placements }
}

function genererGrille(): Grille | null {
  const rng = mulberry32(SEED)
  for (let t = 0; t < 50; t++) {
    const grille = tenter(rng)
    if (grille) return grille
  }
  return null
}

/* ───────── Jeu ───────── */

interface Trouve {
  mot: string
  cles: string[]
}

const inverser = (s: string) => s.split('').reverse().join('')

function Jeu({
  grille,
  debut: heureDebut,
  onFinish,
}: { grille: Grille; debut: number } & Pick<GameProps, 'onFinish'>) {
  const { lettres, placements } = grille

  const [debut, setDebut] = useState<[number, number] | null>(null)
  const [trouves, setTrouves] = useState<Trouve[]>([])
  const [termine, setTermine] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const [tempsFinal, setTempsFinal] = useState<number | null>(null) // figé à la fin
  const envoye = useRef(false)

  const secondesEcoulees = () => Math.max(0, Math.floor((Date.now() - heureDebut) / 1000))
  const ecoule =
    tempsFinal ?? Math.min(TEMPS_MAX, Math.max(0, Math.floor((maintenant - heureDebut) / 1000)))

  const motsTrouves = trouves.map((t) => t.mot)
  const clesTrouvees = new Set(trouves.flatMap((t) => t.cles))
  const tousTrouves = trouves.length === MOTS.length
  const fini = termine || tousTrouves
  const tempsDepasse = termine && tempsFinal !== null && tempsFinal >= TEMPS_MAX
  const score = tousTrouves ? scoreTemps(tempsFinal ?? ecoule) : 0

  // Le chrono tourne tant que la partie n'est pas finie
  useEffect(() => {
    if (tempsFinal !== null) return
    const id = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(id)
  }, [tempsFinal])

  // Temps écoulé : fin automatique, 0 point
  useEffect(() => {
    if (tempsFinal === null && ecoule >= TEMPS_MAX) {
      setDebut(null)
      setTermine(true)
      setTempsFinal(TEMPS_MAX)
    }
  }, [ecoule, tempsFinal])

  // Cases des mots manquants, révélées en fin de partie
  const clesManquantes = new Set<string>()
  if (fini) {
    for (const p of placements) {
      if (motsTrouves.includes(p.mot)) continue
      for (let i = 0; i < p.mot.length; i++) clesManquantes.add(key(p.row + p.dr * i, p.col + p.dc * i))
    }
  }

  function cliquer(r: number, c: number) {
    if (fini) return
    setMessage(null)

    // Premier clic : début du mot
    if (!debut) {
      setDebut([r, c])
      return
    }
    // Clic sur la même case : annule
    if (debut[0] === r && debut[1] === c) {
      setDebut(null)
      return
    }

    const dr = r - debut[0]
    const dc = c - debut[1]
    // Cases non alignées : la nouvelle case devient le début
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) {
      setDebut([r, c])
      return
    }

    const n = Math.max(Math.abs(dr), Math.abs(dc)) + 1
    const sr = Math.sign(dr)
    const sc = Math.sign(dc)
    const cles: string[] = []
    let texte = ''
    for (let i = 0; i < n; i++) {
      const rr = debut[0] + sr * i
      const cc = debut[1] + sc * i
      cles.push(key(rr, cc))
      texte += lettres[rr][cc]
    }

    const mot = MOTS.find((m) => m === texte || m === inverser(texte))
    setDebut(null)

    if (!mot) {
      setMessage("Ce n'est pas un mot de la liste.")
    } else if (motsTrouves.includes(mot)) {
      setMessage('Tu as déjà trouvé ce mot.')
    } else {
      setTrouves((t) => [...t, { mot, cles }])
      // Dernier mot trouvé : on fige le chrono
      if (motsTrouves.length + 1 === MOTS.length) setTempsFinal(secondesEcoulees())
    }
  }

  function abandonner() {
    if (!window.confirm('Abandonner donne 0 point. Continuer ?')) return
    setDebut(null)
    setMessage(null)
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
        Mots trouvés : <strong>{trouves.length}</strong> / {MOTS.length} · ⏱{' '}
        <strong style={{ color: !fini && ecoule >= TEMPS_MAX - 60 ? 'crimson' : undefined }}>
          {formatTemps(ecoule)}
        </strong>
      </p>
      <p style={{ minHeight: '1.5em', margin: '0 0 0.6rem', color: 'crimson' }}>
        {message ?? (debut && !fini ? 'Touche maintenant la dernière lettre du mot.' : '')}
      </p>

      {/* Grille */}
      <div style={{ overflowX: 'auto', paddingBottom: 6 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${TAILLE}, ${TAILLE_CASE}px)`,
            gridAutoRows: `${TAILLE_CASE}px`,
            gap: 1,
            width: 'max-content',
            margin: '0 auto',
          }}
        >
          {lettres.map((ligne, r) =>
            ligne.map((lettre, c) => {
              const k = key(r, c)
              const estDebut = debut?.[0] === r && debut?.[1] === c

              let fond = '#fff'
              if (estDebut) fond = '#fff59d'
              else if (clesTrouvees.has(k)) fond = '#c8e6c9'
              else if (clesManquantes.has(k)) fond = '#ffe0b2'

              return (
                <button
                  key={k}
                  onClick={() => cliquer(r, c)}
                  aria-label={`Ligne ${r + 1}, colonne ${c + 1}, lettre ${lettre}`}
                  style={{
                    padding: 0,
                    fontSize: 15,
                    fontWeight: 'bold',
                    color: '#222',
                    backgroundColor: fond,
                    border: '1px solid #bbb',
                    borderRadius: 0,
                    cursor: fini ? 'default' : 'pointer',
                  }}
                >
                  {lettre}
                </button>
              )
            }),
          )}
        </div>
      </div>

      {/* Liste des mots */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.3rem 0.9rem',
          justifyContent: 'center',
          margin: '1rem 0',
        }}
      >
        {MOTS.map((mot) => {
          const trouve = motsTrouves.includes(mot)
          return (
            <span
              key={mot}
              style={{
                fontWeight: 'bold',
                color: trouve ? 'green' : '#222',
                textDecoration: trouve ? 'line-through' : 'none',
              }}
            >
              {mot}
            </span>
          )
        })}
      </div>

      {!fini ? (
        <button onClick={abandonner} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
          Abandonner (0 point)
        </button>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          <p style={{ color: tousTrouves ? 'green' : 'crimson', fontWeight: 'bold' }}>
            {tousTrouves
              ? `Bravo, grille terminée en ${formatTemps(tempsFinal ?? ecoule)} !`
              : tempsDepasse
                ? 'Temps écoulé ! (les mots manquants sont en orange)'
                : `Abandon : ${trouves.length} / ${MOTS.length} mots trouvés (les autres sont en orange)`}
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
      <h3 style={{ textAlign: 'center' }}>Mots mêlés</h3>
      <ul>
        <li>
          Retrouve les <strong>{MOTS.length} mots</strong> cachés dans la grille : horizontalement,
          verticalement, en diagonale, {SENS_INVERSE ? 'dans les deux sens' : 'de gauche à droite'}.
        </li>
        <li>Touche la première lettre du mot, puis la dernière.</li>
        <li>
          <strong>Les points dépendent de ta rapidité</strong> : 100 points si tu finis en moins de{' '}
          {TEMPS_PARFAIT / 60} min, puis de moins en moins.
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

export default function Day09MotsMeles({ onFinish }: GameProps) {
  const [grille] = useState<Grille | null>(genererGrille)
  const [debut, setDebut] = useState<number | null>(lireDebut) // reprise si déjà commencé

  if (!grille) {
    return (
      <p style={{ color: 'crimson' }}>
        Impossible de générer la grille. Change la valeur de <code>SEED</code> ou augmente{' '}
        <code>TAILLE</code> dans le fichier du jeu.
      </p>
    )
  }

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
  return <Jeu grille={grille} debut={debut} onFinish={onFinish} />
}