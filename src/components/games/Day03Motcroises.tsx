import { useRef, useState, type KeyboardEvent } from 'react'
import type { GameProps } from './types'

/* ───────── Données : à personnaliser ───────── */

interface Mot {
  reponse: string // MAJUSCULES, sans accents, sans espace ni tiret
  indice: string
}

const MOTS: Mot[] = [
  { reponse: 'SAMOUSSAS', indice: "Ti triangles frites" },
  { reponse: 'HOTTE', indice: 'Grand panier que le Père Noël porte sur le dos' },
  { reponse: 'LETCHI', indice: 'Fruit rouge à la peau rugueuse' },
  { reponse: 'CYCLONE', indice: "Phénomène météo qui touche l'île en été" },
  { reponse: 'MALOYA', indice: "Musique réunionnaise classée à l'UNESCO" },
  { reponse: 'LONGANI', indice: "Petit fruit rond à peau brun clair, surnommé « œil de dragon »" },
  { reponse: 'BICHIQUE', indice: "Ti poissons la rivière" },
  { reponse: 'MAGRET', indice: 'Bout de canard qu\'on sert pas cuit' },
  { reponse: 'AUSTRAL', indice: "Se dit de l'hémisphère Sud" },
  { reponse: 'CADEAU', indice: 'A ne pas oublier à faire à Anaé le 25' },
  { reponse: 'NIMES', indice: 'Ville de Lolo' },
  { reponse: 'CHOMAGE', indice: "Pov: Anaé est au ..." },
  { reponse: 'ORANGE', indice: 'Boîte de Guillaume' },
  { reponse: 'GARMIN', indice: 'Marque de montre connecté que Anaé veut' },
  { reponse: 'TIJEAN', indice: 'Héro des histoires que papa nous racontait petit' },
]

const SEED = 2026 // change ce nombre pour obtenir une autre disposition
const MAX_VERIFS = 1
const PENALITE = 15 // points perdus par vérification
const TAILLE_CASE = 30

/* ───────── Génération de la grille ───────── */

type Dir = 'H' | 'V'

interface Cell {
  lettre: string
  H?: number // index du mot horizontal passant par cette case
  V?: number // index du mot vertical
  numero?: number
}
interface Placement {
  index: number
  row: number
  col: number
  dir: Dir
  numero: number
}
interface Grille {
  cells: Map<string, Cell>
  placements: Placement[]
  lignes: number
  colonnes: number
}

const key = (r: number, c: number) => `${r},${c}`

/** Générateur pseudo-aléatoire à graine : même graine = même grille */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Essai {
  cells: Map<string, Cell>
  placements: { index: number; row: number; col: number; dir: Dir }[]
}

function tenter(rng: () => number): Essai | null {
  const cells = new Map<string, Cell>()
  const placements: Essai['placements'] = []

  // Renvoie le nombre de croisements si le mot peut être posé, sinon null
  const verifier = (mot: string, row: number, col: number, dir: Dir): number | null => {
    const dr = dir === 'V' ? 1 : 0
    const dc = dir === 'H' ? 1 : 0
    if (cells.has(key(row - dr, col - dc))) return null
    if (cells.has(key(row + dr * mot.length, col + dc * mot.length))) return null

    let croisements = 0
    for (let i = 0; i < mot.length; i++) {
      const r = row + dr * i
      const c = col + dc * i
      const cell = cells.get(key(r, c))
      if (cell) {
        if (cell.lettre !== mot[i] || cell[dir] !== undefined) return null
        croisements++
      } else if (cells.has(key(r + dc, c + dr)) || cells.has(key(r - dc, c - dr))) {
        return null // case collée à un autre mot
      }
    }
    return croisements
  }

  const poser = (index: number, row: number, col: number, dir: Dir) => {
    const mot = MOTS[index].reponse
    for (let i = 0; i < mot.length; i++) {
      const r = row + (dir === 'V' ? i : 0)
      const c = col + (dir === 'H' ? i : 0)
      const cell = cells.get(key(r, c)) ?? { lettre: mot[i] }
      cell[dir] = index
      cells.set(key(r, c), cell)
    }
    placements.push({ index, row, col, dir })
  }

  // Mots les plus longs en premier (avec un peu de hasard)
  const ordre = MOTS.map((m, i) => ({ i, k: m.reponse.length + rng() * 3 }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.i)

  poser(ordre[0], 0, 0, 'H')
  let restants = ordre.slice(1)

  while (restants.length > 0) {
    let progres = false
    for (const index of [...restants]) {
      const mot = MOTS[index].reponse
      const candidats: { row: number; col: number; dir: Dir; n: number }[] = []

      for (const [k, cell] of cells) {
        const [r, c] = k.split(',').map(Number)
        for (let i = 0; i < mot.length; i++) {
          if (mot[i] !== cell.lettre) continue
          for (const dir of ['H', 'V'] as Dir[]) {
            const row = dir === 'V' ? r - i : r
            const col = dir === 'H' ? c - i : c
            const n = verifier(mot, row, col, dir)
            if (n) candidats.push({ row, col, dir, n })
          }
        }
      }

      if (candidats.length === 0) continue
      const max = Math.max(...candidats.map((c) => c.n))
      const meilleurs = candidats.filter((c) => c.n === max)
      const choix = meilleurs[Math.floor(rng() * meilleurs.length)]
      poser(index, choix.row, choix.col, choix.dir)
      restants = restants.filter((i) => i !== index)
      progres = true
    }
    if (!progres) return null // un mot n'a pas pu être placé
  }
  return { cells, placements }
}

function genererGrille(): Grille | null {
  const rng = mulberry32(SEED)
  let meilleur: { essai: Essai; minR: number; minC: number; lignes: number; colonnes: number; score: number } | null = null

  // On tente plusieurs fois et on garde la grille la plus compacte
  for (let t = 0; t < 400; t++) {
    const essai = tenter(rng)
    if (!essai) continue
    const coords = [...essai.cells.keys()].map((k) => k.split(',').map(Number))
    const minR = Math.min(...coords.map(([r]) => r))
    const maxR = Math.max(...coords.map(([r]) => r))
    const minC = Math.min(...coords.map(([, c]) => c))
    const maxC = Math.max(...coords.map(([, c]) => c))
    const lignes = maxR - minR + 1
    const colonnes = maxC - minC + 1
    const score = Math.max(lignes, colonnes) * 1000 + lignes * colonnes
    if (!meilleur || score < meilleur.score) {
      meilleur = { essai, minR, minC, lignes, colonnes, score }
    }
  }
  if (!meilleur) return null

  const { essai, minR, minC, lignes, colonnes } = meilleur

  // Décalage pour que la grille commence en (0, 0)
  const cells = new Map<string, Cell>()
  for (const [k, cell] of essai.cells) {
    const [r, c] = k.split(',').map(Number)
    cells.set(key(r - minR, c - minC), { ...cell })
  }

  // Numérotation dans l'ordre de lecture
  const departs = [...new Set(essai.placements.map((p) => key(p.row - minR, p.col - minC)))]
    .map((k) => k.split(',').map(Number) as [number, number])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const numeros = new Map(departs.map(([r, c], i) => [key(r, c), i + 1]))

  const placements: Placement[] = essai.placements
    .map((p) => {
      const row = p.row - minR
      const col = p.col - minC
      return { index: p.index, row, col, dir: p.dir, numero: numeros.get(key(row, col))! }
    })
    .sort((a, b) => a.numero - b.numero || a.dir.localeCompare(b.dir))

  for (const p of placements) cells.get(key(p.row, p.col))!.numero = p.numero

  return { cells, placements, lignes, colonnes }
}

/* ───────── Outils ───────── */

function normaliserLettre(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
}

/* ───────── Jeu ───────── */

interface Selection {
  row: number
  col: number
  dir: Dir
}

function Jeu({ grille, onFinish }: { grille: Grille } & Pick<GameProps, 'onFinish'>) {
  const { cells, placements, lignes, colonnes } = grille

  const [saisies, setSaisies] = useState<Record<string, string>>({})
  const [sel, setSel] = useState<Selection>({
    row: placements[0].row,
    col: placements[0].col,
    dir: placements[0].dir,
  })
  const [verifs, setVerifs] = useState(0)
  const [montrerErreurs, setMontrerErreurs] = useState(false)
  const [termine, setTermine] = useState(false)
  const refs = useRef<Record<string, HTMLInputElement | null>>({})
  const envoye = useRef(false)

  /* Mot actif */
  const indexActif = cells.get(key(sel.row, sel.col))?.[sel.dir]
  const motActif = placements.find((p) => p.index === indexActif && p.dir === sel.dir)

  function casesDuMot(p: Placement): string[] {
    const len = MOTS[p.index].reponse.length
    return Array.from({ length: len }, (_, i) =>
      key(p.row + (p.dir === 'V' ? i : 0), p.col + (p.dir === 'H' ? i : 0)),
    )
  }
  const clesActives = new Set(motActif ? casesDuMot(motActif) : [])

  /* Score */
  const motEstCorrect = (p: Placement) =>
    casesDuMot(p).every((k) => saisies[k] === cells.get(k)!.lettre)
  const motsCorrects = placements.filter(motEstCorrect).length
  const score = Math.max(
    0,
    Math.round(((motsCorrects / placements.length) * 100) / 5) * 5 - verifs * PENALITE,
  )

  /* Navigation */
  function aller(r: number, c: number, dir: Dir) {
    setSel({ row: r, col: c, dir })
    refs.current[key(r, c)]?.focus()
  }

  function cliquerCase(r: number, c: number) {
    const cell = cells.get(key(r, c))!
    let dir = sel.dir
    if (sel.row === r && sel.col === c) {
      if (cell.H !== undefined && cell.V !== undefined) dir = dir === 'H' ? 'V' : 'H'
    } else if (cell[dir] === undefined) {
      dir = dir === 'H' ? 'V' : 'H'
    }
    setSel({ row: r, col: c, dir })
  }

  function deplacer(r: number, c: number, dr: number, dc: number) {
    const cible = cells.get(key(r + dr, c + dc))
    if (!cible) return
    const dirSouhaitee: Dir = dr !== 0 ? 'V' : 'H'
    const dir = cible[dirSouhaitee] !== undefined ? dirSouhaitee : dirSouhaitee === 'H' ? 'V' : 'H'
    aller(r + dr, c + dc, dir)
  }

  /* Saisie */
  function saisir(r: number, c: number, valeur: string) {
    if (termine) return
    const lettre = normaliserLettre(valeur.slice(-1))
    setMontrerErreurs(false)
    setSaisies((s) => ({ ...s, [key(r, c)]: lettre }))
    if (lettre) {
      const dr = sel.dir === 'V' ? 1 : 0
      const dc = sel.dir === 'H' ? 1 : 0
      const suivante = cells.get(key(r + dr, c + dc))
      if (suivante?.[sel.dir] !== undefined) aller(r + dr, c + dc, sel.dir)
    }
  }

  function touche(e: KeyboardEvent<HTMLInputElement>, r: number, c: number) {
    if (termine) return
    const flèches: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }
    if (flèches[e.key]) {
      e.preventDefault()
      deplacer(r, c, ...flèches[e.key])
    } else if (e.key === 'Backspace' && !saisies[key(r, c)]) {
      // Case vide : on recule d'une case et on l'efface
      e.preventDefault()
      const dr = sel.dir === 'V' ? 1 : 0
      const dc = sel.dir === 'H' ? 1 : 0
      const pr = r - dr
      const pc = c - dc
      if (cells.get(key(pr, pc))?.[sel.dir] !== undefined) {
        setSaisies((s) => ({ ...s, [key(pr, pc)]: '' }))
        aller(pr, pc, sel.dir)
      }
    }
  }

  /* Actions */
  function verifier() {
    if (verifs >= MAX_VERIFS || termine) return
    setVerifs((v) => v + 1)
    setMontrerErreurs(true)
  }

  function terminer() {
    const vides = [...cells.keys()].filter((k) => !saisies[k]).length
    if (vides > 0 && !window.confirm(`Il reste ${vides} case(s) vide(s). Terminer quand même ?`)) return
    setMontrerErreurs(false)
    setTermine(true)
  }

  function valider() {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  const aDesErreurs = Object.entries(saisies).some(([k, v]) => v && v !== cells.get(k)?.lettre)

  return (
    <div style={{ textAlign: 'center' }}>
      {/* Définition active */}
      <p style={{ minHeight: '2.6em', fontStyle: 'italic', margin: '0.2rem 0 0.8rem' }}>
        {motActif ? (
          <>
            <strong>
              {motActif.numero} {motActif.dir === 'H' ? '→' : '↓'}
            </strong>{' '}
            {MOTS[motActif.index].indice} ({MOTS[motActif.index].reponse.length} lettres)
          </>
        ) : (
          'Clique sur une case pour commencer'
        )}
      </p>

      {/* Grille */}
      <div style={{ overflowX: 'auto', paddingBottom: 6 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${colonnes}, ${TAILLE_CASE}px)`,
            gridAutoRows: `${TAILLE_CASE}px`,
            gap: 1,
            width: 'max-content',
            margin: '0 auto',
          }}
        >
          {Array.from({ length: lignes * colonnes }, (_, n) => {
            const r = Math.floor(n / colonnes)
            const c = n % colonnes
            const k = key(r, c)
            const cell = cells.get(k)
            if (!cell) return <div key={k} />

            const saisie = saisies[k] ?? ''
            const fausse = saisie !== '' && saisie !== cell.lettre
            const estSel = sel.row === r && sel.col === c

            let fond = '#fff'
            if (termine) fond = saisie === cell.lettre ? '#c8e6c9' : '#ffcdd2'
            else if (montrerErreurs && fausse) fond = '#ffcdd2'
            else if (estSel) fond = '#fff59d'
            else if (clesActives.has(k)) fond = '#fffde7'

            return (
              <div key={k} style={{ position: 'relative' }}>
                <input
                  ref={(el) => {
                    refs.current[k] = el
                  }}
                  value={termine ? cell.lettre : saisie}
                  readOnly={termine}
                  onChange={(e) => saisir(r, c, e.target.value)}
                  onClick={() => cliquerCase(r, c)}
                  onKeyDown={(e) => touche(e, r, c)}
                  autoComplete="off"
                  autoCapitalize="characters"
                  aria-label={`Ligne ${r + 1}, colonne ${c + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    boxSizing: 'border-box',
                    padding: 0,
                    textAlign: 'center',
                    fontSize: 16, // 16px minimum : évite le zoom automatique sur iPhone
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    color: '#222',
                    backgroundColor: fond,
                    border: '1px solid #888',
                    borderRadius: 0,
                    caretColor: 'transparent',
                  }}
                />
                {cell.numero && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 1,
                      left: 2,
                      fontSize: 9,
                      lineHeight: 1,
                      color: '#555',
                      pointerEvents: 'none',
                    }}
                  >
                    {cell.numero}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Boutons */}
      {!termine ? (
        <div style={{ marginTop: '1rem' }}>
          {montrerErreurs && (
            <p style={{ color: aDesErreurs ? 'crimson' : 'green', fontWeight: 'bold' }}>
              {aDesErreurs ? 'Les cases rouges sont fausses.' : "Aucune erreur pour l'instant 👍"}
            </p>
          )}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={verifier}
              disabled={verifs >= MAX_VERIFS}
              style={{ padding: '0.5rem 1rem', cursor: verifs >= MAX_VERIFS ? 'not-allowed' : 'pointer' }}
            >
              Vérifier ({MAX_VERIFS - verifs} restante{MAX_VERIFS - verifs > 1 ? 's' : ''}, −{PENALITE} pts)
            </button>
            <button onClick={terminer} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
              Terminer la grille
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: '1.2rem' }}>
          <p style={{ fontWeight: 'bold' }}>
            {motsCorrects} / {placements.length} mots corrects
            {verifs > 0 && ` · −${verifs * PENALITE} pts de vérification`}
          </p>
          <p style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score} points</p>
          <button onClick={valider} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
            Valider mon score
          </button>
        </div>
      )}

      {/* Liste des définitions */}
      <div style={{ textAlign: 'left', marginTop: '1.5rem' }}>
        {(['H', 'V'] as Dir[]).map((d) => (
          <div key={d}>
            <h4 style={{ margin: '0.8rem 0 0.3rem' }}>
              {d === 'H' ? 'Horizontalement →' : 'Verticalement ↓'}
            </h4>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {placements
                .filter((p) => p.dir === d)
                .sort((a, b) => a.numero - b.numero)
                .map((p) => (
                  <li key={p.index}>
                    <button
                      onClick={() => aller(p.row, p.col, p.dir)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '0.2rem 0',
                        cursor: 'pointer',
                        textAlign: 'left',
                        color: '#222',
                        fontWeight: motActif?.index === p.index ? 'bold' : 'normal',
                      }}
                    >
                      {p.numero}. {MOTS[p.index].indice} ({MOTS[p.index].reponse.length})
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ───────── Composant du jour ───────── */

export default function Day03MotsCroises({ onFinish }: GameProps) {
  const [grille] = useState<Grille | null>(genererGrille)

  if (!grille) {
    return (
      <p style={{ color: 'crimson' }}>
        Impossible de générer la grille. Change la valeur de <code>SEED</code> dans le fichier du jeu.
      </p>
    )
  }
  return <Jeu grille={grille} onFinish={onFinish} />
}