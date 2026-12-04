
import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'

const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

interface Questions {
  question: string
  reponses: string[] // réponses acceptées, déjà normalisées (minuscules, sans accents)
  affichage: string  // réponse affichée si le joueur échoue
  indice?: string    // affiché après 2 erreurs
}

const QUESTIONS: Questions[] = [
    {
    question:
      'Le 20 décembre, c\'est le combienième jour de l\'année ? (hors année bissextile)',
    reponses: ['354'],
    affichage: 'Le 354e jour de l\'année',
    indice: 'Plus que 10.',
  },
  {
    question:
      'Quel footballer français est né le 20 décembre 1998 ?',
    reponses: ['kylian mbappé', 'kylian mbappe','mbappe', 'kiks', 'kyky de bondy'],
    affichage: 'Kylian Mbappé',
    indice: 'On lui parle pas d\'âge.',
  },
  {
    question: "En quelle année a été proclamée l'abolition de l'esclavage à La Réunion ?",
    reponses: ['1848'],
    affichage: ' en 1848',
    indice: 'C\'était au milieu du XIXe siècle.',
  },
  {
    question: 'Comment appelle-t-on la fête d\'aujourd\'hui, le 20 décembre, à La Réunion ?',
    reponses: ['kaf','cafre', 'fèt kaf', 'fete kaf', 'fête kaf', 'fet kaf', 'fèt caf', 'fete caf', 'fête caf', 'fet caf'],
    affichage: 'La fèt kaf',
    indice: 'Même sonorité que la caisse d\'allocation familiale.',
  },
  {
    question:
      "Avant la culture de la canne à sucre, à quelle culture était destinée la terre de La Réunion ?",
    reponses: ['cafe', 'cafe bourbon'],
    affichage: 'Le café',
    indice: 'Ingrédient principale du dessert préféré de la plus drôle de la famille.',
  },
  {
    question:
      "Qui à proclamé l'abolition de l'esclavage à La Réunion ?",
    reponses: ['sarda garriga', 'sarda-garriga'],
    affichage: 'Sarda Garriga',
    indice: 'Son nom ressemble à sardine.',
  },
  {
    question:
      "Comment appelle-t-on les esclaves qui ont fui les plantations pour se réfugier dans les montagnes de La Réunion ?",
    reponses: ['marron', 'marrons'],
    affichage: 'Les marrons',
    indice: 'Couleur.',
  },
  {
    question:
      "Donne le nom d'un esclave célèbre de La Réunion.",
    reponses: ['cimandef', 'mafate', 'dimitile', 'anchaing', 'furcy', 'edmond albius', 'albius'],
    affichage: '4 esclaves marrons célèbres : Cimandef, Mafate, Dimitile et Anchaing',
    indice: 'Le nom d\'un cirque de La Réunion.',
  },
  {
    question:
      'Quel artiste à écrit le morceau Fètkaf de l\'album Foutan Fonnkér en mémoire des escalves réunionnais ?',
    reponses: ['danyèl waro', 'daniel waro', 'waro', 'danyel waro'],
    affichage: 'Danyèl Waro',
    indice: 'Papa est fan.',
  },
  {
    question:
      'Comment appelle-t-on l\'instrument de musique fabriqué en mâts de choka, en hampes de fleurs de canne à sucre remplies de graines de canna ou de cascavelle ?',
    reponses: ['kayamb', 'kayanm'],
    affichage: 'Kayamb',
    indice: 'WSH abuses. T\'as besoin d\'un indice là ??',
  },
]

const MAX_ESSAIS = 2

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

export default function Day20Quiz({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [erreurs, setErreurs] = useState(0)
  const [saisie, setSaisie] = useState('')
  const [statut, setStatut] = useState<Statut>('en_cours')
  const [points, setPoints] = useState<number[]>([]) // points bruts par énigme
  const [message, setMessage] = useState<string | null>(null)
  const envoye = useRef(false)

  const question = QUESTIONS[etape]
  const derniere = etape === QUESTIONS.length - 1
  const total = points.reduce((a, b) => a + b, 0)
  const score = SCORES[total]
  const fini = derniere && statut !== 'en_cours'

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (statut !== 'en_cours' || !saisie.trim()) return

    if (question.reponses.includes(normaliser(saisie))) {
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
        Question <strong>{etape + 1}</strong> / {QUESTIONS.length}
      </p>

      <p style={{ fontSize: '1.15rem', margin: '1.2rem 0' }}>{question.question}</p>

      {statut === 'en_cours' && (
        <>
          <p aria-label={`${essaisRestants} essais restants`}>
            {'❤️'.repeat(essaisRestants)}
            {'🖤'.repeat(erreurs)}
          </p>

          {erreurs >= 1 && question.indice && (
            <p style={{ fontStyle: 'italic' }}>💡 Indice : {question.indice}</p>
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
          Bravo ! C'était bien : {question.affichage} (
          {erreurs === 0 ? '1er essai' : `${erreurs + 1}e essai`})
        </p>
      )}
      {statut === 'echoue' && (
        <p style={{ color: 'crimson', fontWeight: 'bold' }}>
          Raté ! La réponse était : {question.affichage}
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