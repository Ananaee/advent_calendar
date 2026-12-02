// src/components/games/Day07Recettes.tsx
import { useRef, useState } from 'react'
import type { GameProps } from './types'
import dessertImg from '../../assets/images/mangoletchi.png'
import cocktailImg from '../../assets/images/passion.png'
// import MiniJeu from './Day07MiniJeu'   // ← décommenter si tu ajoutes un jeu



interface Recette {
  titre: string
  image: string        
  ingredients: string[]
  etapes: string[]
  conseils: string    
}

const DESSERT: Recette = {
  titre: 'Tiramisu Mangue Letchi',
  image: dessertImg,
  ingredients: ['6 oeufs', '30 boudoirs', '500g de mascarpone', '100g de sucre', '3 mangues', 'Une vingtaine de letchis', '1 pincée de sel', 'Eau'],
  etapes: ['Séparer les blancs des jaunes d\'oeufs', 'Monter les blancs en neige avec une pincée de sel.', 'Mélanger les jaunes avec le sucre jusqu\'à ce que le mélange blanchisse', 'Ajouter le mascarpone aux jaunes et mélanger délicatement', 'Incorporer les blancs en neige au mélange précédent', 'Couper les mangues et les letchis en petits morceaux', 'Faire cuire l\'eau, le sucre et le tiers des mangues pendant une dizaine de minutes.', 'Mixer la préparation jusqu\'à ce qu\'elle soit homogène', 'Tremper rapidement les boudoirs dans la préparation et les disposer dans le fond d\'un plat', 'Ajouter la moitié des morceaux de fruits restants, puis la moitié du mélange oeufs-mascarpone.', 'Répéter l\'opération avec les boudoirs, les fruits et le mélange oeufs-mascarpone.', 'Mettre au réfrigérateur pendant au moins 4 heures avant de servir.'],
  conseils: 'On a fait ce tiramisu pour l\'anniversaire de Vivien avec Mireille (sans les letchis) et c\'était vraiment hyper rafraichissant et bon! Probablement très sucré (j\'ai mis les quantités au pif mdr).',
}

const COCKTAIL: Recette = {
  titre: 'Passionnément passionné',
  image: cocktailImg,
  ingredients: ['10cl de Prosecco', '6cl de jus de fruit de la passion', '2cl jus de citron vert', '1cl de liqueur de passion', '1cl de sirop de canne', '4/5 feuilles de menthe fraîche'],
  etapes: ['Mettre de la glace pilée au fond du verre', 'Taper les feuilles de menthe pour libérer les arômes et les déposer dans le verre','Mettre la liqueur de passion dans le verre', 'Ajouter le jus de fruit de la passion, le jus de citron vert et le sirop de canne', 'Mélanger délicatement avec une cuillère', 'Compléter avec le Prosecco', 'Décorer avec une tranche de fruit de la passion et une feuille de menthe'],
  conseils: 'J\'ai jamais goûté ce cocktail, mais il a l\'air délicieux !',
}

/* ───────── Onglets ───────── */

type Onglet = 'dessert' | 'cocktail'
// Avec un jeu : type Onglet = 'dessert' | 'cocktail' | 'jeu'

const ONGLETS: { id: Onglet; label: string }[] = [
  { id: 'dessert', label: 'Dessert' },
  { id: 'cocktail', label: 'Cocktail' },
  // { id: 'jeu', label: 'Jeu' },
]

/* ───────── Affichage d'une recette ───────── */

function RecetteView({ recette }: { recette: Recette }) {
  return (
    <article style={{ textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                {recette.image && (
            <img src={recette.image} alt={recette.titre} style={{ width: '30%', maxHeight: 320, objectFit: 'cover', borderRadius: 12}}
            />
            )}

            <h3 style={{ margin: 0 }}>
                {recette.titre}
            </h3>
        </div>

      <h4>Ingrédients</h4>
      <ul>
        {recette.ingredients.map((ing, i) => (
          <li key={i}>{ing}</li>
        ))}
      </ul>

      <h4>Étapes</h4>
      <ol>
        {recette.etapes.map((etape, i) => (
          <li key={i} style={{ marginBottom: 6 }}>{etape}</li>
        ))}
      </ol>

      <h4>Conseils / anecdote</h4>
      <p style={{ fontStyle: 'italic' }}>{recette.conseils}</p>
    </article>
  )
}

/* ───────── Composant du jour ───────── */

export default function Day19Recipe({ onFinish }: GameProps) {
  const [onglet, setOnglet] = useState<Onglet>('dessert')
  const envoye = useRef(false)

  function terminer(score: number) {
    if (envoye.current) return
    envoye.current = true
    onFinish(score)
  }

  return (
    <div>
      {/* Boutons de choix */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: '1rem' }}>
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            aria-pressed={onglet === o.id}
            style={{
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: onglet === o.id ? 'bold' : 'normal',
              color: '#222',
              backgroundColor: onglet === o.id ? '#c8e6c9' : '#f0f0f0',
              border: '1px solid #ccc',
              borderRadius: 8,
            }}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Contenu */}
      {onglet === 'dessert' && <RecetteView recette={DESSERT} />}
      {onglet === 'cocktail' && <RecetteView recette={COCKTAIL} />}

      {/*
      {onglet === 'jeu' && <MiniJeu onFinish={terminer} />}
      */}

      {/* Validation (version sans jeu) */}
      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <button onClick={() => terminer(100)} style={{ padding: '0.6rem 1.2rem', cursor: 'pointer' }}>
          J'ai lu les recettes ✓
        </button>
      </div>
    </div>
  )
}