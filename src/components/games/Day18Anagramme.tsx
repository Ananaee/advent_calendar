// src/components/games/Day04Anagrammes.tsx
import { useRef, useState, type FormEvent } from 'react'
import type { GameProps } from './types'

interface Anagramme {
  mot: string            // MAJUSCULES, sans accents
  affichage: string      // texte montré à la fin (avec accents)
  indice: string          // indice affiché s'il ne reste qu'une vie et qu'une fois
  alternatives?: string[] // autres mots valides avec les mêmes lettres
}

const ANAGRAMMES: Anagramme[] = [
  { mot: 'GUIRLANDE', affichage: 'Guirlande', indice: 'Ça brille sur le sapin' },
  { mot: 'CHEMINEE', affichage: 'Cheminée', indice: 'Le Père Noël passe par là' },
  { mot: 'MANDARINE', affichage: 'Mandarine', indice: 'Un fruit qu\'on mange en décembre' },
]

const MAX_VIES = 3
// Index = vies perdues (0 à 2)
const SCORES_VICTOIRE = [100, 85, 70]
// Index = nombre d'anagrammes trouvées (0 à 2)
const SCORES_DEFAITE = [0, 20, 45]

/** Minuscules, sans accents, uniquement a-z */
function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '')
}

const trier = (s: string) => s.split('').sort().join('')

function melanger(mot: string): string[] {
  const lettres = mot.split('')
  let res = lettres
  // On re-mélange tant que le résultat est identique au mot
  while (res.join('') === mot) {
    res = [...lettres]
    for (let i = res.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[res[i], res[j]] = [res[j], res[i]]
    }
  }
  return res
}

export default function Day18Anagramme({ onFinish }: GameProps) {
  const [etape, setEtape] = useState(0)
  const [vies, setVies] = useState(MAX_VIES)
  const [resolues, setResolues] = useState(0)
  const [saisie, setSaisie] = useState('')
  const [reussi, setReussi] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [melanges, setMelanges] = useState<string[][]>(() =>
    ANAGRAMMES.map((a) => melanger(a.mot)),
  )
  const envoye = useRef(false)

  const anagramme = ANAGRAMMES[etape]
  const derniere = etape === ANAGRAMMES.length - 1
  const viesPerdues = MAX_VIES - vies
  const [indiceUtilisé, setIndiceUtilisé] = useState(false)

  const perdu = vies === 0
  const gagne = derniere && reussi
  const fini = perdu || gagne
  const score = gagne ? SCORES_VICTOIRE[viesPerdues] : SCORES_DEFAITE[resolues]

  const champStyle = {
    padding: '0.5rem',
    fontSize: '1rem',
    color: '#222',
    backgroundColor: '#fff',
    minWidth: 0,
  } as const

  function verifier(e: FormEvent) {
    e.preventDefault()
    if (fini || reussi) return

    const reponse = normaliser(saisie)
    if (!reponse) return

    // Mauvaises lettres : on prévient sans pénaliser
    if (trier(reponse) !== trier(anagramme.mot.toLowerCase())) {
      setMessage('Utilise exactement toutes les lettres proposées.')
      return
    }

    const valides = [anagramme.mot, ...(anagramme.alternatives ?? [])].map((m) =>
      m.toLowerCase(),
    )
    if (valides.includes(reponse)) {
      setResolues((n) => n + 1)
      setReussi(true)
      setMessage(null)
    } else {
      setVies((v) => v - 1)
      setSaisie('')
      setMessage("Ce n'est pas le bon mot, tu perds une vie !")
    }

    if (viesPerdues >= 2 && anagramme.indice) {
        setIndiceUtilisé(true)
    }
  }

  function suivante() {
    setEtape((n) => n + 1)
    setSaisie('')
    setReussi(false)
    setMessage(null)
  }

  function remelanger() {
    setMelanges((prev) =>
      prev.map((m, i) => (i === etape ? melanger(ANAGRAMMES[i].mot) : m)),
    )
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p>
        Anagramme <strong>{etape + 1}</strong> / {ANAGRAMMES.length}
      </p>
      <p aria-label={`${vies} vies restantes`}>
        {'❤️'.repeat(vies)}
        {'🖤'.repeat(viesPerdues)}
      </p>

      {viesPerdues >= 2 && anagramme.indice && !indiceUtilisé && (
        <p style={{ fontStyle: 'italic' }}>💡 {anagramme.indice}</p>
      )}

      {/* Lettres mélangées */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          justifyContent: 'center',
          margin: '1.2rem 0',
        }}
      >
        {melanges[etape].map((lettre, i) => (
          <span
            key={i}
            style={{
              width: 38,
              height: 44,
              display: 'grid',
              placeItems: 'center',
              fontSize: '1.4rem',
              fontWeight: 'bold',
              color: '#222',
              background: '#f0f0f0',
              borderRadius: 6,
              border: '1px solid #ccc',
            }}
          >
            {lettre}
          </span>
        ))}
      </div>

      {!fini && !reussi && (
        <>
          {message && <p style={{ color: 'crimson' }}>{message}</p>}

          <form onSubmit={verifier} style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <input
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Ton mot"
              autoFocus
              style={champStyle}
            />
            <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
              Valider
            </button>
          </form>

          <button
            onClick={remelanger}
            style={{ marginTop: '0.8rem', padding: '0.4rem 0.9rem', cursor: 'pointer' }}
          >
            Mélanger
          </button>
        </>
      )}

      {reussi && (
        <p style={{ color: 'green', fontWeight: 'bold' }}>
          Bravo ! C'était bien : {anagramme.affichage}
        </p>
      )}
      {perdu && (
        <p style={{ color: 'crimson', fontWeight: 'bold' }}>
          Plus de vies ! La réponse était : {anagramme.affichage}
        </p>
      )}

      {reussi && !derniere && (
        <button
          onClick={suivante}
          style={{ marginTop: '1rem', padding: '0.6rem 1.2rem', cursor: 'pointer' }}
        >
          Anagramme suivante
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