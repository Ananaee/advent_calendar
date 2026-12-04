// src/components/games/Day18Rebus.tsx
import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'
import imgRebus1 from '../../assets/images/rebus/escalier.jpg'
import imgRebus2 from '../../assets/images/rebus/palmier.jpg'
import imgRebus3 from '../../assets/images/rebus/ricochet.jpg'
import imgRebus4 from '../../assets/images/rebus/mousse.jpg'
import imgRebus5 from '../../assets/images/rebus/etoile-de-mer.jpg'
import imgRebus6 from '../../assets/images/rebus/coconut.jpg'
import imgRebus7 from '../../assets/images/rebus/pokemon.jpg'
import imgRebus8 from '../../assets/images/rebus/boucané.png'
import imgRebus9 from '../../assets/images/rebus/mafate.png'
import imgRebus10 from '../../assets/images/rebus/salazie.png'
import imgRebus11 from '../../assets/images/rebus/piton.png'
import imgRebus12 from '../../assets/images/rebus/carry.png'
import imgRebus13 from '../../assets/images/rebus/route.png'
import imgRebus14 from '../../assets/images/rebus/bossfinale.jpg'
import imgRebus15 from '../../assets/images/rebus/joyeuxnoel.png'



/* ───────── Données : à personnaliser ───────── */

interface Rebus {
  elements?: string[] // emojis ou texte, affichés côte à côte avec un « + » entre eux
  image?: string      // optionnel : si renseignée, elle remplace les éléments
  reponses: string[]  // réponses acceptées (accents, majuscules et articles ignorés)
  affichage: string   // réponse montrée à la fin
  explication: string // décomposition montrée à la fin
  
}

const REBUS: Rebus[] = [
  {
    
    image:imgRebus1,
    reponses: ['escalier'],
    affichage: 'Un escalier',
    explication: 'S + K + LIT + ET = ESCALIER',
  },
  {
    image:imgRebus2,
    reponses: ['palmier'],
    affichage: 'Palmier',
    explication: 'PALME + MIE + ET = PALMIER',
  },
  {
    image:imgRebus3,
    reponses: ['ricochet'],
    affichage: 'Un ricochet',
    explication: 'RIZ + K + HOCHET = RICOCHET',
  },
  {
    image:imgRebus4,
    reponses: ['mousse au chocolat'],
    affichage: 'Une mousse au chocolat',
    explication: 'MOUSSE + EAU + CHAUD + COLLE + A = MOUSSE AU CHOCOLAT',
  },
  {
    image:imgRebus5,
    reponses: ['etoile de mer'],
    affichage: 'Une étoile de mer',
    explication: 'HAIE + TOIT + L + OEUF + 2 + MER = ETOILE DE MER',
  },
  {
    image:imgRebus6,
    reponses: ['noix de coco'],
    affichage: 'Une noix de coco',
    explication: 'NOIX + 2 + COQ + EAU = NOIX DE COCO',
  },
  {
    image:imgRebus7,
    reponses: ['pokemon'],
    affichage: 'Un pokemon',
    explication: 'POT + QUAI + MOT + NOEUD = POKEMON',
  },
  {
    image:imgRebus9,
    reponses: ['mafate'],
    affichage: 'Mafate',
    explication: 'MAT + FA + T = MAFATE',
  },
  {
    image:imgRebus8,
    reponses: ['boucane'],
    affichage: 'Du boucané',
    explication: 'BOUH + K + NEZ = BOUCANE',
  },
  {
    image:imgRebus10,
    reponses: ['salazie'],
    affichage: 'Salazie',
    explication: 'CA + LA + ZZZ + I = SALAZIE',
  },
  {
    image:imgRebus11,
    reponses: ['piton des neiges', 'piton des neige'],
    affichage: 'Le Piton des Neiges',
    explication: 'PIE + THON + DE + NEZ + J = PITON DES NEIGES',
  },
  {
    image:imgRebus12,
    reponses: ['cari porc pomme de terre', 'carri porc pomme de terre', 'cari porc pomme de terres', 'carri porc pomme de terres','cary porc pomme de terre', 'carry porc pomme de terre', 'cary porc pomme de terres', 'carry porc pomme de terres'],
    affichage: 'Carry porc pomme de terre',
    explication: 'K + RIZ + POT + RRR + POT + M + 2 + TERRE = CARRY PORC POMME DE TERRE',
  },
  {
    image:imgRebus13,
    reponses: ['route en corniche'],
    affichage: 'La route en corniche',
    explication: 'LA + ROUE + TEMPS + K\' OR + NID + SHHH = LA ROUTE EN CORNICHE',
  },
  {
    image:imgRebus14,
    reponses: ['etre ou ne pas etre tel est la question', 'etre ou ne pas etre telle est la question'],
    affichage: 'Être ou ne pas être telle est la question',
    explication: 'HETRE + HOUX + NOEUD + PAS + HETRE + T + ELLE + HAIE + LA + QUESTION ',
  },
  {
    image:imgRebus15,
    reponses: ['joyeux noel'],
    affichage: 'Joyeux Noël !',
    explication: 'JOUE + AIL + OEUFS + N \' EAU + AILE = JOYEUX NOËL',
  },
  
]

const MAX_ESSAIS = 3
const POINTS_MAX = REBUS.length * MAX_ESSAIS // 3 pts max par rébus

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
    .replace(/[^a-z0-9]+/g, ' ') // ponctuation, apostrophes
    .trim()
    .replace(/^(un|une|le|la|les|l|des|d) /, '') // articles
}

const estCorrect = (saisie: string, attendues: string[]) =>
  attendues.map(normaliser).includes(normaliser(saisie))

const estOperateur = (t: string) => /^[+−-]/.test(t)

type Statut = 'en_cours' | 'reussi' | 'echoue'

/* ───────── Affichage d'un rébus ───────── */

function RebusView({ rebus, numero }: { rebus: Rebus; numero: number }) {
  if (rebus.image) {
    return (
      <img
        src={rebus.image}
        alt={`Rébus n°${numero}`}
        style={{
          display: 'block',
          maxWidth: '100%',
          maxHeight: 220,
          margin: '1rem auto',
          objectFit: 'contain',
          borderRadius: 12,
        }}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`Rébus n°${numero}`}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 10,
        justifyContent: 'center',
        alignItems: 'center',
        margin: '1.2rem 0',
        padding: '1rem',
        borderRadius: 12,
        background: '#f6f3ea',
        color: '#ffffff',
      }}
    >
      {(rebus.elements ?? []).map((el, i, tous) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '2.4rem', fontWeight: 'bold', lineHeight: 1.1 }}>{el}</span>
          {i < tous.length - 1 && !estOperateur(tous[i + 1]) && (
            <span style={{ fontSize: '1.6rem', opacity: 0.5 }}>+</span>
          )}
        </span>
      ))}
    </div>
  )
}

/* ───────── Composant ───────── */

export default function Day08Rebus({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [erreurs, setErreurs] = useState(0)
  const [saisie, setSaisie] = useState('')
  const [statut, setStatut] = useState<Statut>('en_cours')
  const [points, setPoints] = useState<number[]>([]) // points bruts par rébus (0 à 3)
  const [message, setMessage] = useState<string | null>(null)
  const envoye = useRef(false)

  const rebus = REBUS[etape]
  const derniere = etape === REBUS.length - 1
  const total = points.reduce((a, b) => a + b, 0)
  const score = calculerScore(total)
  const fini = derniere && statut !== 'en_cours'
  const essaisRestants = MAX_ESSAIS - erreurs

  const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (statut !== 'en_cours' || !saisie.trim()) return

    if (estCorrect(saisie, rebus.reponses)) {
      setPoints((p) => [...p, MAX_ESSAIS - erreurs]) // 3, 2 ou 1
      setStatut('reussi')
      setMessage(null)
      return
    }

    const nouvelles = erreurs + 1
    setErreurs(nouvelles)
    setSaisie('')
    if (nouvelles >= MAX_ESSAIS) {
      setPoints((p) => [...p, 0])
      setStatut('echoue')
      setMessage(null)
    } else {
      setMessage("Ce n'est pas ça, essaie encore !")
    }
  }

  function suivante() {
    setEtape((n) => n + 1)
    setErreurs(0)
    setSaisie('')
    setStatut('en_cours')
    setMessage(null)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Rébus <strong>{etape + 1}</strong> / {REBUS.length} 
      </p>

      <RebusView rebus={rebus} numero={etape + 1} />

      {statut === 'en_cours' && (
        <>
          <p aria-label={`${essaisRestants} essais restants`}>
            {'❤️'.repeat(essaisRestants)}
            {'🖤'.repeat(erreurs)}
          </p>

          
          {message && <p style={{ color: 'crimson' }}>{message}</p>}

          <form onSubmit={verifier} style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <input
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Ta réponse"
              autoFocus
              style={champStyle}
            />
            <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
              Valider
            </button>
          </form>
        </>
      )}

      {statut === 'reussi' && (
        <div>
          <p style={{ color: 'green', fontWeight: 'bold' }}>
            Bravo ! C'était : {rebus.affichage} ({erreurs === 0 ? '1er essai' : `${erreurs + 1}e essai`})
          </p>
          <p style={{ fontStyle: 'italic' }}>{rebus.explication}</p>
        </div>
      )}
      {statut === 'echoue' && (
        <div>
          <p style={{ color: 'crimson', fontWeight: 'bold' }}>
            Raté ! La réponse était : {rebus.affichage}
          </p>
          <p style={{ fontStyle: 'italic' }}>{rebus.explication}</p>
        </div>
      )}

      {statut !== 'en_cours' && !derniere && (
        <button
          onClick={suivante}
          style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
        >
          Rébus suivant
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