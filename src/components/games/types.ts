export interface GameProps {
  day: number
  /** À appeler UNE seule fois, à la fin de la partie. Score de 0 à 100. */
  onFinish: (score: number) => void
}