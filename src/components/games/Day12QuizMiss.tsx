
import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'

interface Questions {
  question: string
  reponses: string[] // réponses acceptées, déjà normalisées (minuscules, sans accents)
  affichage: string  // réponse affichée si le joueur échoue
  indice?: string    // affiché après 2 erreurs
}

const QUESTIONS: Questions[] = [
    {
    question:
      'A quel compositeur doit-on "Les Quatre Saisons ?',
    reponses: ['vivaldi'],
    affichage: 'Vivaldi',
    indice: 'Il doit certainement beaucoup aimé Aldi.',
  },
  {
    question:
      'De quel pays était originaire l\'artiste Frida Kahlo',
    reponses: ['mexique'],
    affichage: 'Du Mexique',
    indice: 'tacos',
  },
  {
    question: "Claude Monet est l'une des grandes figures de quel mouvement artistique pictural ?",
    reponses: ['impressionnisme'],
    affichage: 'L\'impressionnisme',
    indice: 'Il devait faire bonne impression.',
  },
  {
    question: 'Quel actrice interprète Mercredi addams dans la série Netflix Mercredi?',
    reponses: ['jenna ortega'],
    affichage: 'Jenna Ortega',
    indice: 'Cherche sur google je pense hein',
  },
  {
    question:
      "Dans le roman \"Les misérables\", pour quelle raison Jean Valjean est-il initialement condamné au bagne?",
    reponses: ['vol', 'voler du pain', 'voler du pain pour des enfants'],
    affichage: 'Il a volé du pain pour des enfants.',
    indice: 'Si tu le fais à un oeuf, tu le feras au boeuf.',
  },
  {
    question:
      "Quel roi est associé à la révolution française?",
    reponses: ['louis XVI', 'louis 16', 'louis croix v baton'],
    affichage: 'Louis XVI',
    indice: 'entre 10 et 20',
  },
  {
    question:
      "En 1791, quelle femme rédige la déclaration des droits de la femme et de la citoyenne ?",
    reponses: ['olympe de Gouges', 'olympe'],
    affichage: 'Olympe de Gouges',
    indice: 'Montagne des dieux',
  },
  {
    question:
      "Le 18 juin 1940, depuis quelle ville le général de Gaulle a-t-il lancé son célèbre appel ? ",
    reponses: ['londres', 'london'],
    affichage: 'Londres ',
    indice: 'yes',
  },
  {
    question:
      'Selon l\'article 1er de la constitution française, comment la République française est-elle définie ? ',
    reponses: ['indivisible', 'laique', 'democratique', 'sociale'],
    affichage: 'Une république indivisible, laïque, démocratique et sociale',
    indice: 'réessaye hein',
  },
  {
    question:
      'Combien d\'étoile compte le drapeau de l\'union européenne?',
    reponses: ['12'],
    affichage: '12 étoiles',
    indice: '+ que le nombre de commandemants',
  },
  {
    question:
      'En France, si le président démissionne, qui assure provisoirement ses fonctions ?',
    reponses: ['president du senat'],
    affichage: 'Le président du Sénat',
    indice: 'not Gabriel Attal',
  },
  {
    question:
      'Dans quel département de Nouvelle-Aquitaine un incendie exceptionnel a-t-il parcouru environt 42000 hectares durant l\'été 2026?',
    reponses: ['gironde'],
    affichage: 'La Gironde',
    indice: 'ça commence par G',
  },
  {
    question:
      'Qui est le nouveau directeur de la Star Academy en 2026?',
    reponses: ['mosimann', 'mosiman', 'mosi'],
    affichage: 'Mosimann',
    indice: 'DJ qui a lui même gagné la Star Ac (verlant de la soupe asiatique)',
  },
  {
    question:
      'Quel était l\'un des pays où s\'est déroulée la Coupe du Monde de footbal en 2026?',
    reponses: ['usa', 'etats-unis', 'mexique', 'canada', 'etats unis'],
    affichage: 'Ca s\'est déroulé aux Etats-Unis, au Mexique et au Canada.',
    indice: 'god bless',
  },
  {
    question:
      'Avec quel pays la France partage-t-elle sa plus longue frontière terrestre?',
    reponses: ['bresil'],
    affichage: 'Le Brésil',
    indice: 'Pensez aux DROM',
  },
  {
    question:
      'En quelle année le concours Miss World a-t-il été créé ?',
    reponses: ['1951'],
    affichage: '1951',
    indice: 'Pastis',
  },
  {
    question:
      'Quel est le plus grand organe du corps humain ?',
    reponses: ['peau'],
    affichage: 'La peau',
    indice: 'C\'est visible lorsqu\'on regarde quelqu\'un.',
  },
  {
    question:
      'Un produit coûte 120 €. Après une réduction de 20%, son prix augmente de 25%. Quel est son prix final ?',
    reponses: ['120', '120 euros', '120€'],
    affichage: '120 €',
    indice: 'Prend une calculatrice',
  },
  {
    question:
      'Comment écrit-on 2 800 en toutes lettres ?',
    reponses: ['deux mille huit cents'],
    affichage: 'Deux mille huit cents',
    indice: 'T\'es jamais aller en primaire ?',
  },
  {
    question:
      'Quel numéro national peut être contacté en France pour obtenir de l\'aide face au cyberharcèlement ?',
    reponses: ['3018'],
    affichage: '3018',
    indice: '30 _ _',
  },
]

const MAX_ESSAIS = 2

const SCORES = [0,2,5,8, 10,12, 15,18,20,22, 25,28, 30,32, 35,38, 40,42, 45,48, 50, 52,55, 58,60,62, 65,68,70,72, 75,78, 80, 82, 85,88, 90,92,95, 98,100]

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

export default function Day12QuizMiss({ onFinish }: GameProps) {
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

  const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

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