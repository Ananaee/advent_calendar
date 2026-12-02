// src/components/games/Day16Diff.tsx
import { useRef, useState, type MouseEvent } from 'react'
import type { GameProps } from './types'
import imgOriginale from '../../assets/images/fam.jpg'
import imgModifiee from '../../assets/images/fam_diff.png'

interface Difference {
  id: number
  x: number // % de la largeur de l'image (centre)
  y: number // % de la hauteur
  r: number // rayon de tolérance, en % de la largeur
  label: string
}

const DIFFERENCES: Difference[] = [
  { id: 1, x: 61, y: 12, r: 6, label: 'Nuage' },
  { id: 2, x: 42, y: 12, r: 3, label: 'Mangue' },
  { id: 3, x: 52, y: 22, r: 3, label: 'Papillon' },
  { id: 4, x: 39, y: 81, r: 6, label: 'Basket' },
  { id: 5, x: 32, y: 43, r: 5, label: 'cravate_gui' },
  { id: 6, x: 6, y: 60, r: 6, label: 'Baleine' },
  { id: 7, x: 80, y: 92, r: 4, label: 'Coquillage' },
  { id: 8, x: 14, y: 94, r: 4, label: 'Chipek' },
  { id: 9, x: 42, y: 47, r: 4, label: 'Cravate_lolo' },
  { id: 10, x: 57, y: 35, r: 6, label: 'Cheveux_papa' },
]

const MAX_VIES = 3
const PENALITE = 5 // points perdus par erreur

const arrondi5 = (n: number) => Math.round(n / 5) * 5

type Marque = 'trouvee' | 'manquante'

function Cercles({ marques, prefixe }: { marques: Record<number, Marque>; prefixe: string }) {
  return (
    <>
      {DIFFERENCES.filter((d) => marques[d.id]).map((d) => (
        <span
          key={`${prefixe}-${d.id}`}
          style={{
            position: 'absolute',
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: `${d.r * 2}%`,
            aspectRatio: '1 / 1',
            transform: 'translate(-50%, -50%)',
            border: `3px solid ${marques[d.id] === 'trouvee' ? '#22c55e' : '#f59e0b'}`,
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        />
      ))}
    </>
  )
}

export default function Day07Diff({ onFinish }: GameProps) {
  const [trouvees, setTrouvees] = useState<number[]>([])
  const [vies, setVies] = useState(MAX_VIES)
  const envoye = useRef(false)

  const gagne = trouvees.length === DIFFERENCES.length
  const perdu = vies === 0 && !gagne
  const fini = gagne || perdu
  const erreurs = MAX_VIES - vies
  const score = Math.max(
    0,
    arrondi5((trouvees.length / DIFFERENCES.length) * 100) - erreurs * PENALITE,
  )

  // Marques affichées : les trouvées en vert, et en fin de partie les manquantes en orange
  const marques: Record<number, Marque> = {}
  for (const d of DIFFERENCES) {
    if (trouvees.includes(d.id)) marques[d.id] = 'trouvee'
    else if (perdu) marques[d.id] = 'manquante'
  }

  function cliquer(e: MouseEvent<HTMLImageElement>) {
    if (fini) return

    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = ((e.clientX - rect.left) / rect.width) * 100
    const clickY = ((e.clientY - rect.top) / rect.height) * 100
    const ratio = rect.width / rect.height

    // r est en % de la largeur : on corrige l'axe vertical pour avoir un vrai cercle
    const touche = DIFFERENCES.find(
      (d) => Math.hypot(clickX - d.x, (clickY - d.y) / ratio) <= d.r,
    )

    if (touche) {
      if (!trouvees.includes(touche.id)) setTrouvees((prev) => [...prev, touche.id])
    } else {
      setVies((v) => Math.max(0, v - 1))
    }
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  const imageStyle = { width: '100%', display: 'block', cursor: fini ? 'default' : 'crosshair' } as const

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Trouvées :{' '}
        <strong>
          {trouvees.length} / {DIFFERENCES.length}
        </strong>{' '}
        · Vies : <span aria-label={`${vies} vies restantes`}>{'❤️'.repeat(vies)}{'🖤'.repeat(erreurs)}</span>
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 12,
        }}
      >
        <div style={{ position: 'relative' }}>
          <img
            src={imgOriginale}
            alt="Image originale"
            onClick={cliquer}
            draggable={false}
            style={imageStyle}
          />
          <Cercles marques={marques} prefixe="orig" />
        </div>

        <div style={{ position: 'relative' }}>
          <img
            src={imgModifiee}
            alt="Image modifiée"
            onClick={cliquer}
            draggable={false}
            style={imageStyle}
          />
          <Cercles marques={marques} prefixe="mod" />
        </div>
      </div>

      {!fini && (
        <p style={{ fontSize: '0.9rem' }}>
          Touche l'une des deux images à l'endroit d'une différence. Une erreur coûte une vie.
        </p>
      )}

      {fini && (
        <div style={{ marginTop: '1.2rem' }}>
          <p style={{ color: gagne ? 'green' : 'crimson', fontWeight: 'bold' }}>
            {gagne
              ? `Bravo ! Tu as trouvé les ${DIFFERENCES.length} différences${erreurs > 0 ? ` avec ${erreurs} erreur${erreurs > 1 ? 's' : ''}` : ' sans aucune erreur'} !`
              : `Plus de vies ! Les différences manquantes sont entourées en orange.`}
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