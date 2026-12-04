// src/components/games/Day17ChasseAuTresor.tsx
import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'
// import imgCarte from '../../assets/images/chasse/carte.jpg'   // ← décommenter pour tes images

/* ───────── Données : à remplir ───────── */

interface Etape {
  titre: string
  histoire: string   // texte d'ambiance affiché au-dessus de l'énigme
  enigme: string
  image?: string     // optionnel : import ou URL
  reponses: string[] // réponses acceptées (accents, majuscules et articles sont ignorés)
  indice?: string    // affiché après une première erreur sur l'étape
  affichage: string  // réponse montrée une fois l'étape réussie ou perdue
  reussite: string   // texte affiché quand l'étape est résolue (mène à la suite)
}

const INTRO =
  "En me baladant sur la plage de l'Ermitage, j'ai vu au loin un objet qui brillait au soleil. En m'approchant, j'ai pu découvrir une bouteille en verre qui contenait un parchemin. Il parle d'un trésor caché… Saurez-vous le retrouver ?"

const ETAPES: Etape[] = [
  {
    titre: 'Le point de départ',
    histoire: 'Le parchemin commence ainsi…',
    enigme: 'Titre de ta première énigme ? Écris ici le texte de l’énigme.',
    // image: imgCarte,
    reponses: ['Réponse 1', 'Autre réponse acceptée'],
    indice: 'Un petit coup de pouce…',
    affichage: 'Réponse 1',
    reussite: 'Bravo ! Une porte secrète s’ouvre devant toi…',
  },
  {
    titre: 'Le passage secret',
    histoire: 'Tu avances dans un couloir sombre.',
    enigme: 'Texte de la deuxième énigme.',
    reponses: ['Réponse 2'],
    affichage: 'Réponse 2',
    reussite: 'Le mécanisme s’actionne, tu peux continuer.',
  },
  {
    titre: 'La salle du coffre',
    histoire: 'Tu y es presque. Le coffre se dresse devant toi, mais il est verrouillé.',
    enigme: 'Texte de la dernière énigme.',
    reponses: ['Réponse 3'],
    indice: 'Pense à ce que tu as vu plus tôt.',
    affichage: 'Réponse 3',
    reussite: 'Clic ! Le coffre s’ouvre…',
  },
]

const MAX_VIES = 3
// Index = vies perdues (0 à 2) quand le trésor est trouvé
const SCORES_VICTOIRE = [100, 90, 80]
const SCORE_MAX_DEFAITE = 70

const arrondi5 = (n: number) => Math.round(n / 5) * 5

/** Minuscules, sans accents, ponctuation et articles retirés */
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

/* ───────── Composant ───────── */

export default function Day22ChasseAuTresor({ onFinish }: GameProps) {
  const [commence, setCommence] = useState(false)
  const [etape, setEtape] = useState(0)
  const [vies, setVies] = useState(MAX_VIES)
  const [resolues, setResolues] = useState(0)
  const [saisie, setSaisie] = useState('')
  const [reussi, setReussi] = useState(false)
  const [erreursEtape, setErreursEtape] = useState(0)
  const [message, setMessage] = useState<string | null>(null)
  const envoye = useRef(false)

  const courante = ETAPES[etape]
  const derniere = etape === ETAPES.length - 1
  const viesPerdues = MAX_VIES - vies

  const perdu = vies === 0
  const gagne = derniere && reussi
  const fini = perdu || gagne
  const score = gagne
    ? SCORES_VICTOIRE[viesPerdues]
    : arrondi5((resolues / ETAPES.length) * SCORE_MAX_DEFAITE)

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (fini || reussi || !saisie.trim()) return

    if (estCorrect(saisie, courante.reponses)) {
      setResolues((n) => n + 1)
      setReussi(true)
      setMessage(null)
    } else {
      setVies((v) => v - 1)
      setErreursEtape((n) => n + 1)
      setSaisie('')
      setMessage("Ce n'est pas la bonne réponse, tu perds une vie !")
    }
  }

  function suivante() {
    setEtape((n) => n + 1)
    setSaisie('')
    setReussi(false)
    setErreursEtape(0)
    setMessage(null)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  /* Écran d'introduction */
  if (!commence) {
    return (
      <div style={{ textAlign: 'center' }}>
        {/* <p style={{ fontSize: '3rem', margin: '0.5rem 0' }}>🗺️</p> */}
        <p style={{ fontSize: '1.1rem' }}>{INTRO}</p>
        <p>
          <strong>{ETAPES.length} étapes</strong>, une énigme par étape. Tu as{' '}
          <strong>{MAX_VIES} vies</strong> pour toute la chasse : chaque mauvaise réponse en coûte une.
        </p>
        <button
          onClick={() => setCommence(true)}
          style={{ padding: '0.7rem 1.5rem', fontSize: '1rem', cursor: 'pointer' }}
        >
          🧭 Partir à l'aventure
        </button>
      </div>
    )
  }

  return (
    <div style={{ textAlign: 'center' }}>
      {/* Progression */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center', fontSize: '1.4rem' }}>
        {ETAPES.map((_, i) => (
          <span
            key={i}
            aria-label={`Étape ${i + 1} ${i < resolues ? 'réussie' : i === etape ? 'en cours' : 'à venir'}`}
            style={{ opacity: i <= etape ? 1 : 0.35 }}
          >
            {i < resolues ? '✅' : i === etape ? '📍' : '⬜'}
          </span>
        ))}
        <span style={{ opacity: gagne ? 1 : 0.35 }}>💎</span>
      </div>

      <p aria-label={`${vies} vies restantes`} style={{ margin: '0.6rem 0' }}>
        {'❤️'.repeat(vies)}
        {'🖤'.repeat(viesPerdues)}
      </p>

      <h3 style={{ margin: '0.4rem 0' }}>
        Étape {etape + 1} / {ETAPES.length} : {courante.titre}
      </h3>
      <p style={{ fontStyle: 'italic', margin: '0.2rem 0 0.8rem' }}>{courante.histoire}</p>

      {courante.image && (
        <img
          src={courante.image}
          alt={`Illustration de l'étape ${etape + 1}`}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: 240,
            margin: '0 auto 0.8rem',
            objectFit: 'contain',
            borderRadius: 12,
          }}
        />
      )}

      <p style={{ fontSize: '1.15rem', margin: '0.8rem 0' }}>{courante.enigme}</p>

      {/* Saisie */}
      {!fini && !reussi && (
        <>
          {erreursEtape >= 1 && courante.indice && (
            <p style={{ fontStyle: 'italic' }}>💡 Indice : {courante.indice}</p>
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

      {/* Étape réussie */}
      {reussi && (
        <div>
          <p style={{ color: 'green', fontWeight: 'bold' }}>
            C'était bien : {courante.affichage}
          </p>
          <p style={{ fontStyle: 'italic' }}>{courante.reussite}</p>
        </div>
      )}

      {reussi && !derniere && (
        <button
          onClick={suivante}
          style={{ marginTop: '0.6rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
        >
          Étape suivante ➜
        </button>
      )}

      {/* Défaite */}
      {perdu && (
        <p style={{ color: 'crimson', fontWeight: 'bold' }}>
          Plus de vies ! La réponse était : {courante.affichage}. Le trésor t'échappe…
        </p>
      )}

      {/* Victoire */}
      {gagne && (
        <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
          💎 Bravo, tu as trouvé le trésor
          {viesPerdues > 0 ? ` en perdant ${viesPerdues} vie${viesPerdues > 1 ? 's' : ''}` : ' sans perdre une seule vie'} !
        </p>
      )}

      {fini && (
        <div style={{ marginTop: '1.2rem' }}>
          <p style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score} points</p>
          <button onClick={valider} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
            Valider mon score
          </button>
        </div>
      )}
    </div>
  )
}