// src/components/games/Day22QuiEstCe.tsx
import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'
import img1 from '../../assets/images/who/univers.png' 
import img2 from '../../assets/images/who/jesus.jpg' 
import img3 from '../../assets/images/who/bouchon.png'
import img4 from '../../assets/images/who/noel.png'
import img5 from '../../assets/images/who/chambre.jpg'
import img6 from '../../assets/images/who/lire.jpg'
import img7 from '../../assets/images/who/monde.jpg'
import img8 from '../../assets/images/who/ticket.jpg'
import img9 from '../../assets/images/who/fetiche.jpg'
import img10 from '../../assets/images/who/plat.jpg'
import img11 from '../../assets/images/who/faceapp.jpg'
import img12 from '../../assets/images/who/oscar.jpg'
import img13 from '../../assets/images/who/bbchien.jpg'
import img14 from '../../assets/images/who/cerveau.jpg'
import img15 from '../../assets/images/who/bof.jpg'
import img16 from '../../assets/images/who/chomage.jpg'
import img17 from '../../assets/images/who/wsh.jpg'

/* ───────── Données : à personnaliser ───────── */

// Contenu du menu déroulant
const NOMS: string[] = ['Papa', 'Maman', 'Guillaume', 'Lolo', 'Nanou']

interface QuestionMessage {
  image?: string       // capture d'écran (import)
  auteur: string       // doit être écrit exactement comme dans NOMS
  commentaire?: string // anecdote montrée après la réponse
}

const QUESTIONS: QuestionMessage[] = [
  {
    image: img1,
    auteur: 'Maman',
    commentaire: 'Un classique.',
  },
  {
    image: img2,
    auteur: 'Papa',
    commentaire: 'Priez pour nous.',
  },
  {
    image: img3,
    auteur: 'Guillaume',
  },
  {
    image: img4,
    auteur: 'Maman',
    commentaire: 'J\'attends mon cadeau perso.',
  },
  {
    image: img5,
    auteur: 'Guillaume',
    commentaire: 'Et ça ce voit...',
  },
  {
    image: img6,
    auteur: 'Papa',
    commentaire: '7R0P F4C1L3',
  },
  {
    image: img7,
    auteur: 'Maman',

  },
  {
    image: img8,
    auteur: 'Nanou',
 
  },
  {
    image: img9,
    auteur: 'Lolo',
    commentaire: 'Peut-être on est dans Kirikou.',
  },
  {
    image: img10,
    auteur: 'Guillaume',
    commentaire: 'Miam miam !',
  },
  {
    image: img11,
    auteur: 'Nanou',
    commentaire: 'Trop belle !',
  },
  {
    image: img12,
    auteur: 'Papa',

  },
  {
    image: img13,
    auteur: 'Maman',
    commentaire: 'Il était si petit.',
  },
  {
    image: img14,
    auteur: 'Papa',
    commentaire: 'Big brain.',
  },
  {
    image: img15,
    auteur: 'Lolo',
    commentaire: 'Pas impressioné/10',
  },
  {
    image: img16,
    auteur: 'Guillaume',
    commentaire: 'Aigri/10',
  },
  {
    image: img17,
    auteur: 'Maman',
    commentaire: 'Kaniar/10',
  },
]

const POINTS_MAX = QUESTIONS.length

/** Score sur 100, arrondi au multiple de 5 */
function calculerScore(total: number): number {
  return Math.round(((total / POINTS_MAX) * 100) / 5) * 5
}

/* ───────── Composant ───────── */

export default function Day22QuiEstCe({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [choix, setChoix] = useState('')
  const [corrige, setCorrige] = useState(false)
  const [bonnes, setBonnes] = useState(0)
  const envoye = useRef(false)

  const question = QUESTIONS[etape]
  const derniere = etape === QUESTIONS.length - 1
  const fini = derniere && corrige
  const juste = choix === question.auteur
  const score = calculerScore(bonnes)

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (corrige || !choix) return
    if (choix === question.auteur) setBonnes((n) => n + 1)
    setCorrige(true)
  }

  function suivante() {
    setEtape((n) => n + 1)
    setChoix('')
    setCorrige(false)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Message <strong>{etape + 1}</strong> / {QUESTIONS.length}
      </p>

      <p style={{ fontSize: '0.85rem' }}>Une seule tentative par message.</p>

      {question.image && (
        <img
          src={question.image}
          alt={`Message n°${etape + 1}`}
          draggable={false}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: 320,
            margin: '1rem auto',
            objectFit: 'contain',
            borderRadius: 12,
          }}
        />
      )}


      {!corrige && (
        <>
          <p style={{ margin: '0 0 0.8rem' }}>Qui a envoyé ce message dans le groupe ?</p>
          <form onSubmit={verifier} style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <select
              value={choix}
              onChange={(e) => setChoix(e.target.value)}
              aria-label="Auteur du message"
              style={{ padding: '0.5rem', fontSize: '1rem', color: '#222', backgroundColor: '#fff' }}
            >
              <option value="">— Choisir —</option>
              {NOMS.map((nom) => (
                <option key={nom} value={nom}>
                  {nom}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!choix}
              style={{ padding: '0.5rem 1rem', cursor: choix ? 'pointer' : 'not-allowed' }}
            >
              Valider
            </button>
          </form>
          
        </>
      )}

      {corrige && (
        <div>
          <p style={{ color: juste ? 'green' : 'crimson', fontWeight: 'bold' }}>
            {juste ? `Bravo ! C'était bien ${question.auteur}.` : `Raté ! C'était ${question.auteur}.`}
          </p>
          {question.commentaire && <p style={{ fontStyle: 'italic' }}>{question.commentaire}</p>}
        </div>
      )}

      {corrige && !derniere && (
        <button onClick={suivante} style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
          Message suivant
        </button>
      )}

      {fini && (
        <div style={{ marginTop: '1.5rem' }}>
          <p>
            {bonnes} / {QUESTIONS.length} bonnes réponses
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