import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { GameProps } from './types'
import Day04Anagrammes from './Day18Anagramme'

type GameComponent = LazyExoticComponent<ComponentType<GameProps>>

export const games: Record<number, GameComponent> = {
  1: lazy(() => import('./Day01Pendu')),
  2: lazy(() => import('./Day02Visage')),
  3: lazy(() => import('./Day03Motcroises')),
  4: lazy(() => import('./Day05Enigme')),
  5: lazy(() => import('./Day04Constellations')),
  6: lazy(() => import('./Day06RickRoll')),
  7: lazy(() => import('./Day07Diff')),
  8: lazy(() => import('./Day08Rebus')),
  9: lazy(() => import('./Day09Motmeles')),
  10: lazy(() => import('./Day10Qui')),
  11: lazy(() => import('./Day11Playlist')),
  12: lazy(() => import('./Day12QuizMiss')),
  13: lazy(() => import('./Day13Raclette')),
  14: lazy(() => import('./Day14Musique')),
  15: lazy(() => import('./Day15Kossa')),
  16: lazy(() => import('./Day16Puzzle')),
  17: lazy(() => import('./Day17Memories')),
  18: lazy(() => import('./Day18Anagramme')),
  19: lazy(() => import('./Day19Recipe')),
  20: lazy(() => import('./Day20Quiz')),
  21: lazy(() => import('./Day00Demo')),
  22: lazy(() => import('./Day22Tresor')),
  23: lazy(() => import('./Day23Blindtest')),
  24 : lazy(() => import('./Day00Demo')),
  
}


