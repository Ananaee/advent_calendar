import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'
import img1 from '../../assets/images/visage/pa_teddy.png'
import img2 from '../../assets/images/visage/gui_kiks.png'
import img3 from '../../assets/images/visage/na_jos.png'
import img4 from '../../assets/images/visage/ma_bri.png'
import img5 from '../../assets/images/visage/lo_waro.png'
import img6 from '../../assets/images/visage/pa_melenchon.png'
import img7 from '../../assets/images/visage/gui_niska.png'

/* ───────── Données : à personnaliser ───────── */

interface Morphisme {
  image: string
  nom: string // membre de la famille (doit exister dans NOMS)
  reponses: string[] // célébrités acceptées (accents, majuscules et articles ignorés)
  affichage: string // réponse montrée à la fin
}

// Contenu du menu déroulant
const NOMS: string[] = ['Papa', 'Maman', 'Guillaume', 'Eloïs', 'Anaé']

const MORPHISME: Morphisme[] = [
  {
    image: img1,
    nom: 'Papa',
    reponses: ['teddy riner', 'teddy', 'riner', 'teddy rinner', 'rinner'],
    affichage: 'Papa et Teddy Riner',
  },
  {
    image: img2,
    nom: 'Guillaume',
    reponses: ['kylian mbappe', 'mbappe', 'kiks', 'kyky de bondy'],
    affichage: 'Guillaume et Kylian Mbappé',
  },
  {
    image: img3,
    nom: 'Anaé',
    reponses: ['josephine ange gardien', 'ange gardien', 'josephine', 'mimi mathy', 'mimi', 'michele mathy', 'mimie', 'mimie mathy'],
    affichage: 'Anaé et Mimi Mathy',
  },
  {
    image: img4,
    nom: 'Maman',
    reponses: ['brigitte', 'brigitte macron'],
    affichage: 'Maman et Brigitte Macron',
  },
  {
    image: img5,
    nom: 'Eloïs',
    reponses: ['danyel waro', 'waro', 'daniel waro'],
    affichage: 'Eloïs et Danyel Waro',
  },
  {
    image: img6,
    nom: 'Papa',
    reponses: ['jean luc melenchon', 'melenchon' ,'melenchon '],
    affichage: 'Papa et Jean-Luc Mélenchon',
  },
  {
    image: img7,
    nom: 'Guillaume',
    reponses: ['niska', 'rappeur'],
    affichage: 'Guillaume et Niska',
  },
]

const POINTS_MAX = MORPHISME.length * 2// 1 pt pour le membre + 1 pt pour la célébrité

/** Score sur 100, arrondi au multiple de 5 */
function calculerScore(total: number): number {
  return Math.round(((total / POINTS_MAX) * 100) / 5) * 5
}

function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // accents
    .replace(/[^a-z0-9]+/g, ' ') // ponctuation, tirets, apostrophes
    .trim()
    .replace(/^(un|une|le|la|les|l|des|d) /, '') // articles
}

const estCorrect = (saisie: string, attendues: string[]) =>
  attendues.map(normaliser).includes(normaliser(saisie))

/* ───────── Composant ───────── */

export default function Day02Visage({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [nomChoisi, setNomChoisi] = useState('')
  const [saisie, setSaisie] = useState('')
  const [corrige, setCorrige] = useState(false)
  const [nomOk, setNomOk] = useState(false)
  const [celebriteOk, setCelebriteOk] = useState(false)
  const [points, setPoints] = useState<number[]>([]) // points bruts par visage (0 à 2)
  const envoye = useRef(false)

  const visage = MORPHISME[etape]
  const derniere = etape === MORPHISME.length - 1
  const total = points.reduce((a, b) => a + b, 0)
  const score = calculerScore(total)
  const fini = derniere && corrige
  const dernierPoints = points[points.length - 1]

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (corrige) return
    if (!nomChoisi && !saisie.trim()) return

    const n = nomChoisi === visage.nom
    const c = estCorrect(saisie, visage.reponses)
    setNomOk(n)
    setCelebriteOk(c)
    setPoints((p) => [...p, (n ? 1 : 0) + (c ? 1 : 0)])
    setCorrige(true)
  }

  function suivante() {
    setEtape((n) => n + 1)
    setNomChoisi('')
    setSaisie('')
    setCorrige(false)
    setNomOk(false)
    setCelebriteOk(false)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Visage <strong>{etape + 1}</strong> / {MORPHISME.length}
      </p>

      <img
        src={visage.image}
        alt={`Visage n°${etape + 1}`}
        draggable={false}
        style={{
          display: 'block',
          maxWidth: '100%',
          maxHeight: 260,
          margin: '1rem auto',
          objectFit: 'contain',
          borderRadius: 12,
        }}
      />

      {!corrige && (
        <>
          <p style={{ margin: '0 0 0.8rem' }}>
            Quel membre de la famille se mélange à quelle célébrité ?
          </p>
          <form
            onSubmit={verifier}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}
          >
            <select
              value={nomChoisi}
              onChange={(e) => setNomChoisi(e.target.value)}
              aria-label="Membre de la famille"
              style={champStyle}
            >
              <option value="">— Qui ? —</option>
              {NOMS.map((nom) => (
                <option key={nom} value={nom}>
                  {nom}
                </option>
              ))}
            </select>

            <input
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Quelle célébrité ?"
              aria-label="Célébrité"
              autoFocus
              style={champStyle}
            />

            <button
              type="submit"
              disabled={!nomChoisi && !saisie.trim()}
              style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
            >
              Valider
            </button>
          </form>
        </>
      )}

      {corrige && (
        <div>
          <p style={{ color: dernierPoints === 2 ? 'green' : 'crimson', fontWeight: 'bold' }}>
            {dernierPoints === 2 ? 'Bravo ! ' : `${dernierPoints} / 2 — `}
            C'était : {visage.affichage}
          </p>
          <p style={{ margin: 0 }}>
            {nomOk ? '✅' : '❌'} Membre de la famille · {celebriteOk ? '✅' : '❌'} Célébrité
          </p>
        </div>
      )}

      {corrige && !derniere && (
        <button
          onClick={suivante}
          style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
        >
          Visage suivant
        </button>
      )}

      {fini && (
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