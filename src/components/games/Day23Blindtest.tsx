// src/components/games/Day08Blindtest.tsx
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'

/* ───────── API YouTube (chargée une seule fois) ───────── */

interface YTPlayer {
  loadVideoById(opts: { videoId: string; startSeconds: number; endSeconds: number }): void
  playVideo(): void
  pauseVideo(): void
  destroy(): void
}
interface YTStateEvent {
  data: number
}
declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement,
        opts: {
          width: number
          height: number
          videoId: string
          playerVars: Record<string, number>
          events: {
            onReady: () => void
            onStateChange: (e: YTStateEvent) => void
            onError: () => void
          }
        },
      ) => YTPlayer
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<void> | null = null
function chargerApiYouTube(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve()
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const precedent = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        precedent?.()
        resolve()
      }
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      document.head.appendChild(script)
    })
  }
  return apiPromise
}

/* ───────── Données : à remplir ───────── */

interface Extrait {
  videoId: string
  debut: number // seconde de départ
  duree: number // durée de l'extrait en secondes
  reponses_titre: string[]
  reponses_interprete: string[]
  affichage: string // montré après validation
}

const EXTRAITS: Extrait[] = [
  {
    videoId: 'LZU3W6fzp4w',
    debut: 25,
    duree: 15,
    reponses_titre: ['kafrine dofe', 'kafrine do fe'],
    reponses_interprete: ['kaf malbar', 'kafmalbar'],
    affichage: 'Kafrine dofé de Kaf Malbar',
  },
  {
    videoId: 'm5jwVS7WWt0',
    debut: 5,
    duree: 20,
    reponses_titre: ['noel a la reunion'],
    reponses_interprete: ['jacqueline farreyrol', 'jacqueline farrerol', 'jacqueline farreirol', 'jacqueline fareyrol'],
    affichage: 'Noël à la réunion de Jacqueline Farreyrol',
  },
  {
    videoId: 'GfnZkF9femo',
    debut: 16,
    duree: 15,
    reponses_titre: ['laisse tomber', 'laisse tombe'],
    reponses_interprete: ['sikarlion', 'sika rlion', 'sika r lion', 'sika', 'jessica'],
    affichage: 'Laisse tomber de Sika Rlion',
  },
  {
    videoId: 'u8FhBTkKQvA',
    debut: 30,
    duree: 15,
    reponses_titre: ['charger'],
    reponses_interprete: ['triangle des bermudes', 'mauvais djo', 'kokosvoice', 'mc yoshi'],
    affichage: 'Charger de Triangles des bermudes',
  },
  {
    videoId: 'D9G1VOjN_84',
    debut: 63,
    duree: 15,
    reponses_titre: ['enemy', 'enemi', 'ennemi'],
    reponses_interprete: ['imagine dragons', 'imagine dragon'],
    affichage: 'Enemy d\'Imagine Dragons',
  },
  {
    videoId: 'zgVP0SQZbYc',
    debut: 38,
    duree: 15,
    reponses_titre: ['pomper', 'pompe', 'sega pomper', 'sega pompe'],
    reponses_interprete: ['gary victor', 'mauricien', 'chanteur mauricien', 'chanteur'],
    affichage: 'Sega Pomper de Gary Victor',
  },
  {
    videoId: 'vkiNhHPrwZw',
    debut: 60,
    duree: 20,
    reponses_titre: ['ote grand mere', 'grand mere', 'grand-mere', 'ote grand-mere'],
    reponses_interprete: ['ousanousava'],
    affichage: 'Ote grand-mère de Ousanousava',
  },
  {
    videoId: 'kzJC7OVkUqo',
    debut: 10,
    duree: 42,
    reponses_titre: ['faux2faux','faux 2 faux', 'faux de faux'],
    reponses_interprete: ['t-matt', 't matt' ,'tmatt'],
    affichage: 'Faux 2 faux de T-Matt',
  },
  {
    videoId: '6Kua53nW4yk',
    debut: 40,
    duree: 15,
    reponses_titre: ['demons de minuit', 'demon de minuit'],
    reponses_interprete: ['emile & images', 'emile et images', 'images', 'chanteur'],
    affichage: 'Démons de minuit d\'Emile & Images',
  },
  {
    videoId: 'mqmMdI7KchI',
    debut: 0,
    duree: 14,
    reponses_titre: ['one love'],
    reponses_interprete: ['bob marley', 'marley'],
    affichage: 'One Love de Bob Marley',
  },
  
]

const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

const MAX_ECOUTES = 3
const POINTS_MAX = EXTRAITS.length * 2 // 1 pt titre + 1 pt interprète par extrait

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

const estCorrect = (saisie: string, attendues: string[]) =>
  attendues.map(normaliser).includes(normaliser(saisie))

/* ───────── Composant ───────── */

export default function Day23Blindtest({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [saisieTitre, setSaisieTitre] = useState('')
  const [saisieInterprete, setSaisieInterprete] = useState('')
  const [corrige, setCorrige] = useState(false)
  const [points, setPoints] = useState<number[]>([])
  const [ecoutes, setEcoutes] = useState(0)
  const [enLecture, setEnLecture] = useState(false)
  const [aDemarre, setADemarre] = useState(false) // lecture commencée et pas encore terminée
  const [pret, setPret] = useState(false)
  const [erreurLecteur, setErreurLecteur] = useState(false)

  const conteneurRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)
  const envoye = useRef(false)

  const extrait = EXTRAITS[etape]
  const derniere = etape === EXTRAITS.length - 1
  const total = points.reduce((a, b) => a + b, 0)
  const score = calculerScore(total)
  const fini = derniere && corrige
  const dernierPoints = points[points.length - 1]

  // Un lecteur YouTube par extrait, détruit à la fermeture ou au changement d'extrait
  useEffect(() => {
    let annule = false
    setPret(false)
    setEnLecture(false)
    setADemarre(false)
    setErreurLecteur(false)

    chargerApiYouTube().then(() => {
      if (annule || !conteneurRef.current || !window.YT) return
      const cible = document.createElement('div')
      conteneurRef.current.appendChild(cible)

      playerRef.current = new window.YT.Player(cible, {
        width: 200,
        height: 200,
        videoId: EXTRAITS[etape].videoId,
        playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1 },
        events: {
          onReady: () => !annule && setPret(true),
          onStateChange: (e) => {
            if (annule) return
            setEnLecture(e.data === 1) // 1 = en lecture
            if (e.data === 0) setADemarre(false) // 0 = terminé
          },
          onError: () => !annule && setErreurLecteur(true),
        },
      })
    })

    return () => {
      annule = true
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [etape])

  function basculerLecture() {
    const player = playerRef.current
    if (!player || !pret) return

    if (enLecture) {
      player.pauseVideo()
      return
    }
    if (aDemarre) {
      player.playVideo() // reprise après pause : pas d'écoute consommée
      return
    }
    if (ecoutes >= MAX_ECOUTES) return

    setEcoutes((n) => n + 1)
    setADemarre(true)
    player.loadVideoById({
      videoId: extrait.videoId,
      startSeconds: extrait.debut,
      endSeconds: extrait.debut + extrait.duree,
    })
  }

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (corrige) return
    if (!saisieTitre.trim() && !saisieInterprete.trim()) return

    playerRef.current?.pauseVideo()

    const titreOk = estCorrect(saisieTitre, extrait.reponses_titre)
    const interpreteOk = estCorrect(saisieInterprete, extrait.reponses_interprete)
    setPoints((p) => [...p, (titreOk ? 1 : 0) + (interpreteOk ? 1 : 0)])
    setCorrige(true)
  }

  function suivante() {
    setEtape((n) => n + 1)
    setSaisieTitre('')
    setSaisieInterprete('')
    setCorrige(false)
    setEcoutes(0)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  const plusDEcoutes = ecoutes >= MAX_ECOUTES && !aDemarre
  const desactive = !pret || plusDEcoutes || erreurLecteur

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Extrait <strong>{etape + 1}</strong> / {EXTRAITS.length}
      </p>

      {/* Lecteur YouTube + cache opaque par-dessus */}
      <div
        style={{
          position: 'relative',
          width: 200,
          height: 200,
          margin: '0.5rem auto',
          borderRadius: 16,
          overflow: 'hidden',
          background: '#1b5e20',
        }}
      >
        <div ref={conteneurRef} style={{ position: 'absolute', inset: 0 }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: '#1b5e20',
          }}
        >
          <button
            onClick={basculerLecture}
            disabled={desactive}
            aria-label={enLecture ? 'Mettre en pause' : "Écouter l'extrait"}
            style={{
              width: 88,
              height: 88,
              fontSize: '2.2rem',
              borderRadius: '50%',
              border: '2px solid #fff',
              color: '#fff',
              backgroundColor: desactive ? '#9e9e9e' : '#2e9e4f',
              cursor: desactive ? 'not-allowed' : 'pointer',
            }}
          >
            {enLecture ? '⏸' : '▶'}
          </button>
        </div>
      </div>

      {!pret && !erreurLecteur && <p>Chargement du lecteur…</p>}
      {erreurLecteur && (
        <p style={{ color: 'crimson' }}>
          Cet extrait ne peut pas être lu (vidéo non intégrable ou bloquée).
        </p>
      )}

      <p style={{ marginTop: 0 }}>
        Écoutes : {'🎧'.repeat(MAX_ECOUTES - Math.min(ecoutes, MAX_ECOUTES))}
        {'▫️'.repeat(Math.min(ecoutes, MAX_ECOUTES))}
      </p>

      {!corrige && (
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
            placeholder="Interprète"
            style={champStyle}
          />
          <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
            Valider
          </button>
        </form>
      )}

      {corrige && (
        <p style={{ color: dernierPoints === 2 ? 'green' : 'crimson', fontWeight: 'bold' }}>
          {dernierPoints === 2 ? 'Bravo ! ' : `${dernierPoints} / 2 — `}
          C'était : {extrait.affichage}
        </p>
      )}

      {corrige && !derniere && (
        <button
          onClick={suivante}
          style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
        >
          Extrait suivant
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