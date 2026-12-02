// src/components/games/Day12Constellations.tsx
import { useEffect, useRef, useState } from 'react'
import type { GameProps } from './types'
import OrbitImages from '../effect/OrbitImages'
import etoilePng from '../../assets/images/etoile.png'

/* ───────── Données : à personnaliser ───────── */

interface Signe {
  nom: string
  symbole: string
  dates: string
  horoscope: string // à personnaliser !
}

// Ordre du zodiaque. CONSTELLATIONS doit suivre exactement le même ordre.
const SIGNES: Signe[] = [
  { nom: 'Bélier', symbole: '♈\uFE0E', dates: '21 mars – 19 avril',
    horoscope: "Ton énergie déborde : 2027 t'offrira un projet qui te tient à cœur. Pense juste à ne pas foncer tête baissée." },
  { nom: 'Taureau', symbole: '♉\uFE0E', dates: '20 avril – 20 mai',
    horoscope: "Une année de gourmandise t'attend. Les bonnes tables et les bons moments en famille seront ton carburant." },
  { nom: 'Gémeaux', symbole: '♊\uFE0E', dates: '21 mai – 20 juin',
    horoscope: "Tu auras toujours deux idées en tête, et les deux seront bonnes. Une rencontre surprenante t'attend au printemps." },
  { nom: 'Cancer', symbole: '♋\uFE0E', dates: '21 juin – 22 juillet',
    horoscope: "Ton cocon sera à l'honneur : de belles retrouvailles et des repas qui n'en finissent plus." },
  { nom: 'Lion', symbole: '♌\uFE0E', dates: '23 juillet – 22 août',
    horoscope: "Tu seras au centre de l'attention, et tu adoreras ça. Un compliment inattendu te fera briller." },
  { nom: 'Vierge', symbole: '♍\uFE0E', dates: '23 août – 22 septembre',
    horoscope: "Ton sens de l'organisation fera des miracles. Lâche prise une fois de temps en temps, le monde ne s'écroulera pas." },
  { nom: 'Balance', symbole: '♎\uFE0E', dates: '23 septembre – 22 octobre',
    horoscope: "Après avoir longtemps hésité, tu trancheras enfin. Et ce sera le bon choix." },
  { nom: 'Scorpion', symbole: '♏\uFE0E', dates: '23 octobre – 21 novembre',
    horoscope: "Ton intuition sera ta meilleure alliée. Un secret bien gardé finira par te porter chance." },
  { nom: 'Sagittaire', symbole: '♐\uFE0E', dates: '22 novembre – 21 décembre',
    horoscope: "Un voyage se profile, peut-être plus près que tu ne le crois. Prépare ta valise et ta bonne humeur." },
  { nom: 'Capricorne', symbole: '♑\uFE0E', dates: '22 décembre – 19 janvier',
    horoscope: "Ta persévérance sera enfin récompensée. Offre-toi une pause méritée, tu l'as bien gagnée." },
  { nom: 'Verseau', symbole: '♒\uFE0E', dates: '20 janvier – 18 février',
    horoscope: "Ta créativité sera contagieuse. Une idée un peu folle deviendra ton plus beau souvenir de l'année." },
  { nom: 'Poissons', symbole: '♓\uFE0E', dates: '19 février – 20 mars',
    horoscope: "Tes rêves seront plus proches que jamais. Écoute ton cœur, il a rarement tort." },
]

/* ───────── Constellations (simplifiées) ─────────
   etoiles : positions [x, y] de 0 à 100 (garde-les entre 8 et 92)
   lignes  : paires d'index d'étoiles reliées                    */

interface Constellation {
  etoiles: [number, number][]
  lignes: [number, number][]
}

/** chaine(0,1,2) → [[0,1],[1,2]] */
const chaine = (...n: number[]): [number, number][] =>
  n.slice(1).map((v, i) => [n[i], v] as [number, number])

const CONSTELLATIONS: Constellation[] = [
  { // Bélier
    etoiles: [[14, 66], [40, 50], [64, 44], [88, 30]],
    lignes: chaine(0, 1, 2, 3),
  },
  { // Taureau
    etoiles: [[88, 18], [84, 74], [58, 46], [38, 52], [22, 70], [16, 34], [26, 22]],
    lignes: [...chaine(0, 2, 1), ...chaine(2, 3, 4), ...chaine(3, 5, 6)],
  },
  { // Gémeaux
    etoiles: [[30, 12], [52, 14], [32, 40], [26, 62], [18, 88], [54, 40], [60, 64], [70, 88]],
    lignes: [...chaine(0, 2, 3, 4), ...chaine(1, 5, 6, 7), ...chaine(2, 5)],
  },
  { // Cancer
    etoiles: [[50, 48], [46, 14], [26, 88], [76, 80], [72, 32]],
    lignes: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  { // Lion
    etoiles: [[22, 78], [28, 58], [26, 40], [34, 24], [48, 16], [56, 30], [72, 38], [90, 56], [70, 68]],
    lignes: [...chaine(0, 1, 2, 3, 4, 5), ...chaine(5, 6, 7, 8, 6), ...chaine(0, 8)],
  },
  { // Vierge
    etoiles: [[24, 86], [40, 66], [54, 52], [82, 44], [64, 22], [30, 32], [84, 70]],
    lignes: [...chaine(0, 1, 2, 3, 6), ...chaine(2, 4), ...chaine(2, 5)],
  },
  { // Balance
    etoiles: [[26, 60], [52, 24], [82, 44], [62, 78], [36, 86]],
    lignes: [...chaine(0, 1, 2, 3, 0), ...chaine(0, 4)],
  },
  { // Scorpion
    etoiles: [[14, 16], [26, 26], [12, 40], [40, 46], [50, 60], [58, 74], [68, 84], [82, 86], [90, 74], [86, 60]],
    lignes: [...chaine(0, 1, 3, 4, 5, 6, 7, 8, 9), ...chaine(1, 2)],
  },
  { // Sagittaire (la théière)
    etoiles: [[18, 40], [38, 50], [38, 76], [62, 78], [62, 52], [50, 30], [80, 42], [82, 66]],
    lignes: [...chaine(0, 1, 2, 3, 4, 1), ...chaine(1, 5, 4), ...chaine(4, 6, 7, 3)],
  },
  { // Capricorne
    etoiles: [[8, 26], [30, 18], [56, 38], [90, 30], [66, 62], [44, 84], [24, 50]],
    lignes: chaine(0, 1, 2, 3, 4, 5, 6, 0),
  },
  { // Verseau
    etoiles: [[10, 34], [24, 22], [38, 36], [52, 24], [64, 40], [78, 28], [90, 44], [30, 60], [46, 72], [62, 64], [74, 84]],
    lignes: [...chaine(0, 1, 2, 3, 4, 5, 6), ...chaine(2, 7, 8, 9, 10)],
  },
  { // Poissons
    etoiles: [[8, 22], [20, 12], [28, 26], [14, 34], [40, 50], [52, 72], [66, 60], [76, 38], [90, 34], [92, 52], [78, 56]],
    lignes: [...chaine(0, 1, 2, 3, 0), ...chaine(2, 4, 5, 6, 10), ...chaine(7, 8, 9, 10, 7)],
  },
]

const SEED = 2026 // change ce nombre pour obtenir un autre ordre de numéros
const MAX_ESSAIS = 3
const PENALITE = 5 // points perdus par validation supplémentaire
const ANNEE_HOROSCOPE = 2027

/* ───────── Outils ───────── */

/** Générateur pseudo-aléatoire à graine : même graine = même résultat */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** ORDRE[position affichée] = index du signe correspondant */
const ORDRE: number[] = (() => {
  const rng = mulberry32(SEED)
  let o = SIGNES.map((_, i) => i)
  // identité au départ : on mélange au moins une fois, puis tant que rien n'a bougé
  while (o.every((v, i) => v === i)) {
    o = SIGNES.map((_, i) => i)
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[o[i], o[j]] = [o[j], o[i]]
    }
  }
  return o
})()

const arrondi5 = (n: number) => Math.round(n / 5) * 5

function chargerImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null) // sans PNG, on dessine des points lumineux
    img.src = src
  })
}

/** Dessine une constellation et renvoie un PNG en data-URL */
function dessiner(c: Constellation, numero: number, etoile: HTMLImageElement | null): string {
  const S = 400
  const PAD = 60
  const k = (S - PAD * 2) / 100
  const canvas = document.createElement('canvas')
  canvas.width = S
  canvas.height = S
  const ctx = canvas.getContext('2d')!
  const rng = mulberry32(SEED + numero)

  // Fond de nuit
  const fond = ctx.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S * 0.75)
  fond.addColorStop(0, '#1b2a5e')
  fond.addColorStop(1, '#070b1f')
  ctx.fillStyle = fond
  ctx.fillRect(0, 0, S, S)

  // Petites étoiles de fond
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.15 + rng() * 0.4})`
    ctx.beginPath()
    ctx.arc(rng() * S, rng() * S, 0.6 + rng() * 1.4, 0, Math.PI * 2)
    ctx.fill()
  }

  const pt = ([x, y]: [number, number]): [number, number] => [PAD + x * k, PAD + y * k]

  // Lignes
  ctx.strokeStyle = 'rgba(170,200,255,0.75)'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.shadowColor = 'rgba(140,180,255,0.9)'
  ctx.shadowBlur = 8
  for (const [a, b] of c.lignes) {
    const [x1, y1] = pt(c.etoiles[a])
    const [x2, y2] = pt(c.etoiles[b])
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }
  ctx.shadowBlur = 0

  // Étoiles
  c.etoiles.forEach((e, i) => {
    const [x, y] = pt(e)
    const taille = 38 + (i % 3) * 7

    const halo = ctx.createRadialGradient(x, y, 0, x, y, taille * 0.8)
    halo.addColorStop(0, 'rgba(255,240,180,0.55)')
    halo.addColorStop(1, 'rgba(255,240,180,0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(x, y, taille * 0.8, 0, Math.PI * 2)
    ctx.fill()

    if (etoile) {
      ctx.drawImage(etoile, x - taille / 2, y - taille / 2, taille, taille)
    } else {
      ctx.fillStyle = '#fff6c8'
      ctx.beginPath()
      ctx.arc(x, y, taille / 6, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  // Numéro
  ctx.fillStyle = 'rgba(255,255,255,0.15)'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(36, 36, 26, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 30px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(numero), 36, 37)

  return canvas.toDataURL('image/png')
}

/* ───────── Composant ───────── */

type Fin = 'gagne' | 'perdu' | null

export default function Day04Constellations({ onFinish }: GameProps) {
  const [images, setImages] = useState<string[] | null>(null)
  const [reponses, setReponses] = useState<(number | null)[]>(() => SIGNES.map(() => null))
  const [selection, setSelection] = useState<number | null>(null)
  const [essais, setEssais] = useState(0)
  const [dernier, setDernier] = useState(0) // bonnes réponses à la dernière validation
  const [fin, setFin] = useState<Fin>(null)
  const [signeHoro, setSigneHoro] = useState<number | null>(null)
  const envoye = useRef(false)

  // Génération des images (une seule fois)
  useEffect(() => {
    let annule = false
    chargerImage(etoilePng).then((etoile) => {
      if (annule) return
      setImages(ORDRE.map((signe, position) => dessiner(CONSTELLATIONS[signe], position + 1, etoile)))
    })
    return () => {
      annule = true
    }
  }, [])

  const total = SIGNES.length
  const attribues = reponses.filter((r) => r !== null).length
  const toutRempli = attribues === total
  const score = fin ? Math.max(0, arrondi5((dernier / total) * 100) - (essais - 1) * PENALITE) : 0

  function choisir(position: number, valeur: string) {
    if (fin) return
    setReponses((r) => r.map((v, i) => (i === position ? (valeur === '' ? null : Number(valeur)) : v)))
  }

  function valider() {
    if (fin || !toutRempli) return
    const corrects = reponses.filter((r, i) => r === ORDRE[i]).length
    const n = essais + 1
    setEssais(n)
    setDernier(corrects)
    if (corrects === total) setFin('gagne')
    else if (n >= MAX_ESSAIS) setFin('perdu')
  }

  function terminer() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  if (!images) return <p style={{ textAlign: 'center' }}>Chargement du ciel étoilé… ✨</p>

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ margin: '0 0 0.6rem' }}>
        Associe chaque constellation à son signe astrologique.
        <br />
        Clique sur une constellation de l'orbite pour la choisir.
      </p>

      {/* Orbite */}
      <div
        style={{
          background: 'radial-gradient(circle at 50% 40%, #16224f, #070b1f)',
          borderRadius: 16,
          padding: '6px 0',
        }}
      >
        <OrbitImages
          images={images}
          altPrefix="Constellation n°"
          shape="ellipse"
          radiusX={300}
          radiusY={110}
          rotation={-6}
          duration={60}
          itemSize={140}
          itemRadius={16}
          depth={0.6}
          hoverSpeed={0.2}
          showPath
          pathColor="rgba(160,190,255,0.25)"
          intro={false}
          onItemClick={(index: number) => setSelection(index)}
          centerContent={
            <div style={{ color: '#fff', fontWeight: 'bold', textAlign: 'center', lineHeight: 1.2 }}>
              <div style={{ fontSize: '1.6rem' }}>
                {attribues} / {total}
              </div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>attribuées</div>
            </div>
          }
        />
      </div>

      {/* Constellation sélectionnée */}
      <div style={{ margin: '1rem 0', minHeight: 230 }}>
        {selection === null ? (
          <p style={{ fontStyle: 'italic' }}>👆 Touche une constellation pour lui donner un signe.</p>
        ) : (
          <>
            <img
              src={images[selection]}
              alt={`Constellation n°${selection + 1}`}
              style={{ width: 180, height: 180, borderRadius: 16 }}
            />
            <div style={{ marginTop: 8 }}>
              <label>
                Constellation n°<strong>{selection + 1}</strong> :{' '}
                <select
                  value={reponses[selection] ?? ''}
                  onChange={(e) => choisir(selection, e.target.value)}
                  disabled={fin !== null}
                  style={{ padding: '0.4rem', fontSize: '1rem', color: '#ffffff' }}
                >
                  <option value="">— Choisir un signe —</option>
                  {SIGNES.map((s, i) => {
                    const pris = reponses.some((r, idx) => r === i && idx !== selection)
                    return (
                      <option key={s.nom} value={i} disabled={pris}>
                        {s.symbole} {s.nom}
                        {pris ? ' (déjà attribué)' : ''}
                      </option>
                    )
                  })}
                </select>
              </label>
            </div>
          </>
        )}
      </div>

      {/* Récapitulatif */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
        {reponses.map((r, i) => (
          <button
            key={i}
            onClick={() => setSelection(i)}
            aria-label={`Constellation ${i + 1}${r !== null ? `, ${SIGNES[r].nom}` : ', non attribuée'}`}
            style={{
              minWidth: 52,
              padding: '0.3rem 0.4rem',
              cursor: 'pointer',
              color: '#222',
              backgroundColor: selection === i ? '#fff59d' : r !== null ? '#c8e6c9' : '#f0f0f0',
              border: '1px solid #ccc',
              borderRadius: 8,
            }}
          >
            {i + 1} {r !== null ? SIGNES[r].symbole : '—'}
          </button>
        ))}
      </div>

      {/* Validation */}
      {!fin && (
        <div style={{ marginTop: '1.2rem' }}>
          {essais > 0 && (
            <p style={{ color: 'crimson', fontWeight: 'bold' }}>
              {dernier} / {total} bonnes réponses. Il te reste {MAX_ESSAIS - essais} essai
              {MAX_ESSAIS - essais > 1 ? 's' : ''}.
            </p>
          )}
          <button
            onClick={valider}
            disabled={!toutRempli}
            style={{ padding: '0.6rem 1.2rem', cursor: toutRempli ? 'pointer' : 'not-allowed' }}
          >
            Valider mes réponses ({MAX_ESSAIS - essais} essai{MAX_ESSAIS - essais > 1 ? 's' : ''} restant
            {MAX_ESSAIS - essais > 1 ? 's' : ''})
          </button>
          {!toutRempli && (
            <p style={{ fontSize: '0.9rem' }}>Attribue les {total} signes pour pouvoir valider.</p>
          )}
        </div>
      )}

      {/* Victoire : horoscope */}
      {fin === 'gagne' && (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ color: 'green', fontWeight: 'bold' }}>
            ✨ Bravo, tu as tout trouvé ! Ton horoscope {ANNEE_HOROSCOPE} est débloqué.
          </p>
          <label>
            Ton signe :{' '}
            <select
              value={signeHoro ?? ''}
              onChange={(e) => setSigneHoro(e.target.value === '' ? null : Number(e.target.value))}
              style={{ padding: '0.4rem', fontSize: '1rem', color: '#ffffff' }}
            >
              <option value="">— Choisir —</option>
              {SIGNES.map((s, i) => (
                <option key={s.nom} value={i}>
                  {s.symbole} {s.nom}
                </option>
              ))}
            </select>
          </label>

          {signeHoro !== null && (
            <div
              style={{
                margin: '1rem auto 0',
                padding: '1rem',
                borderRadius: 12,
                background: '#0b1030',
                color: '#fff',
                textAlign: 'left',
              }}
            >
              <h3 style={{ margin: 0, textAlign: 'center' }}>
                {SIGNES[signeHoro].symbole} {SIGNES[signeHoro].nom}
              </h3>
              <p style={{ textAlign: 'center', fontSize: '0.85rem', opacity: 0.75, marginTop: 2 }}>
                {SIGNES[signeHoro].dates}
              </p>
              <p style={{ marginBottom: 0 }}>{SIGNES[signeHoro].horoscope}</p>
            </div>
          )}
        </div>
      )}

      {/* Défaite : solution */}
      {fin === 'perdu' && (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ color: 'crimson', fontWeight: 'bold' }}>
            Plus d'essais ! {dernier} / {total} bonnes réponses.
          </p>
          <p style={{ fontSize: '0.9rem' }}>
            Solution : {ORDRE.map((s, i) => `${i + 1} = ${SIGNES[s].nom}`).join(' · ')}
          </p>
        </div>
      )}

      {fin && (
        <div style={{ marginTop: '1.2rem' }}>
          <p style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score} points</p>
          <button onClick={terminer} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
            Valider mon score
          </button>
          {fin === 'gagne' && (
            <p style={{ fontSize: '0.85rem' }}>Lis ton horoscope avant de valider : cette fenêtre se fermera ensuite.</p>
          )}
        </div>
      )}
    </div>
  )
}