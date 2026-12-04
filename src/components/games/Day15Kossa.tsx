// src/components/games/Day03Enigmes.tsx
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
      "Tic tic dann coin",
    reponses: ['balais', 'bale'],
    affichage: 'Un balais',
    indice: 'Kan mèm la di t, sa le premié ou demand déja de l\'aide',
  },
  {
    question: 'Nana lo bras, na pwin la jamb pourtan li court',
    reponses: ['riviere', 'rivier'],
    affichage: 'La rivière',
    indice: 'Galet',
  },
  {
    question:
      "Mon moushoir dann lo zamé lé mouyé",
    reponses: ['feuille songe', 'fey sonj', 'feuille sonj', 'fey songe'],
    affichage: 'Un feuille songe',
    indice: 'songes y ',
  },
  {
    question: 'Plis i rale dessi, plis i vien courte',
    reponses: ['cigarette', 'sigaret'],
    affichage: 'Un cigarette',
    indice: 'ça tue',
  },
  {
    question: 'Bonom gro vant, la tèt an flèr',
    reponses: ['zanana', 'ananas'],
    affichage: 'Zanana',
    indice: 'fruit',
  },
  {
    question: 'Dans kel lo crapo i baign pas',
    reponses: ['eau coco', 'lo koko', 'lo coco', 'dolo coco', 'dolo koko'],
    affichage: 'Lo coco',
    indice: 'tèt dur',
  },
  {
    question: 'La barb mon gran pèr i sorte par la fenèt',
    reponses: ['fumee', 'fume', 'fime', 'fimee'],
    affichage: 'La fumée',
    indice: 'saucisse, boucané ..',
  },
  {
    question: 'Enn kaz na 100 létaz mé na poin la porte, na poin la fénèt',
    reponses: ['banbou', 'bambou'],
    affichage: 'Bambou',
    indice: 'chine',
  },
  {
    question: 'In seul poto po deux kaz',
    reponses: ['nez', 'ne', 'lo nez', 'lo ne'],
    affichage: 'Lo nez',
    indice: '5 sens',
  },
  {
    question: 'Vant san trip, kolé san tèt',
    reponses: ['boutey', 'bouteille'],
    affichage: 'La bouteille',
    indice: 'néna bouchon',
  },
]

const MAX_ESSAIS = 2
// Index = total de points bruts (0 à 9)
const SCORES = [0,5, 10, 15,20,25,30, 35,40, 45,50, 55, 60, 65,70,75, 80, 85,90,95, 100]

function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // accents
    .replace(/[^a-z0-9]+/g, ' ')     // ponctuation, apostrophes
    .trim()
    .replace(/^(un|une|le|la|les|l|des|d) /, '') // articles
}

type Statut = 'en_cours' | 'reussi' | 'echoue'

export default function Day15Kossa({ onFinish }: GameProps) {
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
  const score = SCORES[total]
  const fini = derniere && statut !== 'en_cours'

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

    if (enigme.reponses.includes(normaliser(saisie))) {
      setPoints((p) => [...p, MAX_ESSAIS - erreurs]) // 3, 2 ou 1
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