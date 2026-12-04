import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'

interface Questions {
  question: string
  reponses_titre: string[]
  reponses_interprete: string[] // réponses acceptées, déjà normalisées (minuscules, sans accents)
  affichage: string // réponse affichée à la fin
}

const QUESTIONS: Questions[] = [
  {
    question:
      'En mi pueblo, todos hablan mal de mí. Sin embargo, no hago daño a nadie. Simplemente, no sigo el mismo camino que los demás.',
    reponses_titre: ['mauvaise reputation'],
    reponses_interprete: ['georges brassens', 'brassens'],
    affichage: 'La Mauvaise réputation de Georges Brassens',
  },
  {
    question:
      'I am ready to change everything, to learn new ways and to do whatever it takes, just so you can love me again.',
    reponses_titre: ['pour que tu m aimes encore'],
    reponses_interprete: ['celine dion', 'celine'],
    affichage: "Pour que tu m'aimes encore de Céline Dion",
  },
  {
    question:
      "Tu me fais perdre la tête, je tourne encore et encore autour de toi. Je ne peux pas m'empêcher de revenir vers toi.",
    reponses_titre: ['li tourner'],
    reponses_interprete: ['alain ramanisum', 'ramanisum'],
    affichage: "Li tourner d'Alain Ramanisum",
  },
  {
    question:
      'No soy perfecta, pero sigo adelante. Aunque la vida me ponga obstáculos, siempre mantengo la cabeza alta y creo en mí misma.',
    reponses_titre: ['ma philosophie'],
    reponses_interprete: ['amel bent'],
    affichage: "Ma philosophie d'Amel Bent",
  },
  {
    question:
      "It's freezing outside! Put something warm on your head before going out into the snow. Don't forget your winter clothes!",
    reponses_titre: ['fous ta cagoule'],
    reponses_interprete: ['fatal bazooka', 'fatal'],
    affichage: 'Fous ta cagoule de Fatal Bazooka',
  },
  {
    question:
      'Si no tienes pareja y alguien quiere conquistar tu corazón, debe demostrar que realmente quiere estar contigo.',
    reponses_titre: ['single ladies'],
    reponses_interprete: ['beyonce'],
    affichage: 'Single Ladies de Beyoncé',
  },
  {
    question:
      'I am looking for someone special, someone who wants to share moments with me and perhaps begin a beautiful relationship.',
    reponses_titre: ['partenaire particulier'],
    reponses_interprete: ['partenaire particulier'],
    affichage: 'Partenaire Particulier de Partenaire Particulier',
  },
  {
    question:
      'Imagina un mundo sin fronteras, sin guerras, sin religiones que nos separen. Un mundo donde todos podamos vivir juntos en paz.',
    reponses_titre: ['imagine'],
    reponses_interprete: ['john lennon', 'lennon'],
    affichage: 'Imagine de John Lennon',
  },
  {
    question:
      "La nuit devient effrayante, les monstres sortent de l'ombre et une atmosphère terrifiante envahit les rues. Tu ferais mieux de ne pas sortir seul !",
    reponses_titre: ['thriller'],
    reponses_interprete: ['michael jackson', 'jackson'],
    affichage: 'Thriller de Michael Jackson',
  },
  {
    question: "Je veux t'aimer et te traiter bien. Je veux t'aimer chaque jour et chaque nuit.",
    reponses_titre: ['is this love'],
    reponses_interprete: ['bob marley', 'marley'],
    affichage: 'Is This Love de Bob Marley',
  },
]

// Index = total de points bruts (0 à 20 : 1 point pour le titre + 1 pour l'interprète, x10 chansons)
const SCORES = [
  0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
]

const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // accents
    .replace(/[^a-z0-9]+/g, ' ') // ponctuation, apostrophes
    .trim()
    .replace(/^(un|une|le|la|les|l|des|d) /, '') // articles
}

type Statut = 'en_cours' | 'reussi' | 'echoue'

export default function Day14Musique({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [saisieTitre, setSaisieTitre] = useState('')
  const [saisieInterprete, setSaisieInterprete] = useState('')
  const [statut, setStatut] = useState<Statut>('en_cours')
  const [points, setPoints] = useState<number[]>([]) // points bruts par chanson (0 à 2)
  const envoye = useRef(false)

  const question = QUESTIONS[etape]
  const derniere = etape === QUESTIONS.length - 1
  const total = points.reduce((a, b) => a + b, 0)
  const score = SCORES[total]
  const fini = derniere && statut !== 'en_cours'

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (statut !== 'en_cours') return
    if (!saisieTitre.trim() && !saisieInterprete.trim()) return

    const titreOk = question.reponses_titre.includes(normaliser(saisieTitre))
    const interpreteOk = question.reponses_interprete.includes(normaliser(saisieInterprete))

    setPoints((p) => [...p, (titreOk ? 1 : 0) + (interpreteOk ? 1 : 0)])
    setStatut(titreOk && interpreteOk ? 'reussi' : 'echoue')
  }

  function suivante() {
    setEtape((n) => n + 1)
    setSaisieTitre('')
    setSaisieInterprete('')
    setStatut('en_cours')
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Chanson <strong>{etape + 1}</strong> / {QUESTIONS.length}
      </p>

      <p style={{ fontSize: '1.15rem', margin: '1.2rem 0' }}>{question.question}</p>

      {statut === 'en_cours' && (
        <form
          onSubmit={verifier}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}
        >
          <input
            value={saisieTitre}
            onChange={(e) => setSaisieTitre(e.target.value)}
            placeholder="Titre de la chanson"
            autoFocus
            style={champStyle}
          />
          <input
            value={saisieInterprete}
            onChange={(e) => setSaisieInterprete(e.target.value)}
            placeholder="Interprète de la chanson"
            style={champStyle}
          />
          <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
            Valider
          </button>
        </form>
      )}

      {statut === 'reussi' && (
        <p style={{ color: 'green', fontWeight: 'bold' }}>
          Bravo ! C'était bien : {question.affichage}
        </p>
      )}
      {statut === 'echoue' && (
        <p style={{ color: 'crimson', fontWeight: 'bold' }}>
          Raté ({points[points.length - 1]} / 2) ! La réponse était : {question.affichage}
        </p>
      )}

      {statut !== 'en_cours' && !derniere && (
        <button
          onClick={suivante}
          style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
        >
          Chanson suivante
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