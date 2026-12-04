import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'

interface Enigme {
  question: string
  reponses: string[] // réponses acceptées, déjà normalisées (minuscules, sans accents)
  affichage: string  // réponse affichée si le joueur échoue
  indice?: string    // affiché après 2 erreurs
}

const ENIGMES: Enigme[] = [
  {
    question:
      "Mon premier se jette lorsque vous jouez aux petits chevaux. Mon deuxième circule dans vos veines. Vous faites mon troisième quand il fait froid. C\'est pendant mon tout qu\'à lieu Noël.",
    reponses: ['decembre'],
    affichage: 'Décembre',
    indice: 'En ce moment…',
  },
  {
    question: 'Monsieur et Madame Relande ont un fils. Comment s\'appelle-t-il ?',
    reponses: ['guy','voisin', 'gui', 'guirlande'],
    affichage: 'Guy ( guirlande )',
    indice: 'Le voisin quoi',
  },
  {
    question:
      "Lorsque l\'hiver arrive, je n\'ai presque plus de feuilles. Pourtant, je ne suis pas un arbre. Qui suis-je ?",
    reponses: ['calendrier', 'calendrie'],
    affichage: 'Un calendrier',
    indice: 'Sous ton nez',
  },
  {
    question:
      "J'ai 13 carreaux mais aucune fenêtre. Qui suis-je ?",
    reponses: ['cartes', 'jeu de cartes', 'jeu de carte', 'carte'],
    affichage: 'Un jeu de cartes',
    indice: 'Demande à Caro',
  },
  {
    question:
      "Quand je mange, je grandis. Quand je bois, je meurs. Qui suis-je ?",
    reponses: ['feu', 'feu de bois', 'feu de cheminee', 'braise', 'braises', 'feux'],
    affichage: 'Un feu',
    indice: 'Think outside the box.',
  },
  {
    question:
      "Je suis né dans l’eau mais quand l’eau me touche je meurs, Qui suis-je ?",
    reponses: ['glaçons', 'glaçon', 'glacon', 'glacons'],
    affichage: 'Un glaçon',
    indice: 'Brrr',
  },
  
]

const MAX_ESSAIS = 2
const POINTS_MAX = ENIGMES.length * MAX_ESSAIS // 2 pts max par énigme

/** Score sur 100, arrondi au multiple de 5 */
function calculerScore(total: number): number {
  return Math.round(((total / POINTS_MAX) * 100) / 5) * 5
}

function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(un|une|le|la|les|l|des|d) /, '')
}

const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

const estCorrect = (saisie: string, attendues: string[]) =>
  attendues.map(normaliser).includes(normaliser(saisie))



type Statut = 'en_cours' | 'reussi' | 'echoue'

export default function Day05Enigmes({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [erreurs, setErreurs] = useState(0)
  const [saisie, setSaisie] = useState('')
  const [statut, setStatut] = useState<Statut>('en_cours')
  const [points, setPoints] = useState<number[]>([]) // points bruts par énigme
  const [message, setMessage] = useState<string | null>(null)
  const envoye = useRef(false)

  const enigme = ENIGMES[etape]
  const derniere = etape === ENIGMES.length - 1
  const total = points.reduce((a, b) => a + b, 0)
 const score = calculerScore(total)            
  const fini = derniere && statut !== 'en_cours'

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (statut !== 'en_cours' || !saisie.trim()) return

    if (estCorrect(saisie, enigme.reponses)) {    // à la place de enigme.reponses.includes(normaliser(saisie))
      setPoints((p) => [...p, MAX_ESSAIS - erreurs]) // 2 ou 1 
      setStatut('reussi')
      setMessage(null)
      return
    }

    const nouvellesErreurs = erreurs + 1
    setErreurs(nouvellesErreurs)
    setSaisie('')
    if (nouvellesErreurs >= MAX_ESSAIS) {
      setPoints((p) => [...p, 0])
      setStatut('echoue')
      setMessage(null)
    } else {
      setMessage('Ce n\'est pas ça, essaie encore !')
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

  const essaisRestants = MAX_ESSAIS - erreurs

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Énigme <strong>{etape + 1}</strong> / {ENIGMES.length}
      </p>

      <p style={{ fontSize: '1.15rem', margin: '1.2rem 0' }}>{enigme.question}</p>

      {statut === 'en_cours' && (
        <>
          <p aria-label={`${essaisRestants} essais restants`}>
            {'❤️'.repeat(essaisRestants)}
            {'🖤'.repeat(erreurs)}
          </p>

          {erreurs >= 1 && enigme.indice && (
            <p style={{ fontStyle: 'italic' }}>💡 Indice : {enigme.indice}</p>
          )}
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
        <p style={{ color: 'green', fontWeight: 'bold' }}>
          Bravo ! C'était bien : {enigme.affichage} (
          {erreurs === 0 ? '1er essai' : `${erreurs + 1}e essai`})
        </p>
      )}
      {statut === 'echoue' && (
        <p style={{ color: 'crimson', fontWeight: 'bold' }}>
          Raté ! La réponse était : {enigme.affichage}
        </p>
      )}

      {statut !== 'en_cours' && !derniere && (
        <button onClick={suivante} style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
          Énigme suivante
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