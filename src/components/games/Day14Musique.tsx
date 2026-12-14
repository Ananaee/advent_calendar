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
      'No, a la gente buena no le gusta eso. Seguimos un camino diferente al de ellos. Todo el mundo habla mal de mi. A excepcion del mudo, claro.',
    reponses_titre: ['mauvaise reputation'],
    reponses_interprete: ['georges brassens', 'brassens'],
    affichage: 'La Mauvaise réputation de Georges Brassens',
  },
  {
    question:
      'I will find your soul, in the cold, in the flames. I will put a magic trick on you, so you can love me again.',
    reponses_titre: ['pour que tu m aimes encore', 'tu m aimes encore', 'tu m\'aimes encore', 'pour que tu m\'aimes encore'],
    reponses_interprete: ['celine dion', 'celine', 'dion'],
    affichage: "Pour que tu m'aimes encore de Céline Dion",
  },
  {
    question:
      "Pour débuter, il est en train de danser, de tous les cotés, il est en train de tourner.",
    reponses_titre: ['li tourner', 'li tourne', 'tourner', 'tourne', 'litourner', 'litourne'],
    reponses_interprete: ['alain ramanisum', 'ramanisum', 'mauricien'],
    affichage: "Li tourner d'Alain Ramanisum",
  },
  {
    question:
      'I was walking on the avenue. The heart open to the unknown. I wanted to say hello to anyone. Anyone and it was you.',
    reponses_titre: ['champs-elysees', 'champs elysees', 'champselysees', 'champs-elysee', 'champs elysee', 'champselysee' ],
    reponses_interprete: ['joe dassin', 'dassin'],
    affichage: "Les Champs-Elysées de Joe Dassin",
  },
  {
    question:
      "Travaille, travaille, travaille, travaille, travaille, travaille.",
    reponses_titre: ['work'],
    reponses_interprete: ['rihanna', 'drake' , 'rihanna drake', 'rihanna et draka', 'rihana', 'riri'],
    affichage: 'Work de Rihanna (feat. Drake)',
  },
  {
    question:
      'But it doesn\'t necessarily mean become attached and poison ourselves, with an arrow that deludes us."',
    reponses_titre: ['on s\'attache', 'attache', 'on s attache'],
    reponses_interprete: ['Christophe mae', 'mae', 'christophe'],
    affichage: 'On s\'attache de Christophe Maé',
  },
  {
    question:
      'Let\'s go children of fatherland! The day of glory has come. ',
    reponses_titre: ['marseillaise'],
    reponses_interprete: ['france', 'garde republicaine'],
    affichage: 'La Marseillaise eh oui',
  },
  {
    question:
      'Imagina a todas las personas compartiendo todo el mundo. Puedes decir que soy un sonador, pero no soy el unico.',
    reponses_titre: ['imagine'],
    reponses_interprete: ['john lennon', 'lennon'],
    affichage: 'Imagine de John Lennon',
  },
  {
    question:
      "My country, crazy boat. Where are they taking us? ",
    reponses_titre: ['bato fou', 'bateau fou', 'batofou', 'bateaufou'],
    reponses_interprete: ['ziskakan'],
    affichage: 'Bato fou de Ziskakan',
  },
  {
    question: "Nous partagerons la même chambre , ouai. Pour que Jah fournisse le pain. Est-ce de l'amour ? Est-ce de l'amour ? Est-ce de l'amour ? Est-ce de l'amour que je ressens?",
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