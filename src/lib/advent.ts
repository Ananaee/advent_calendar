
export const TOTAL_DAYS = 24
const ADVENT_YEAR = 2026

export function getCurrentDay(): number {
  // Mode debug : /?day=12 (uniquement en dev)
  if (import.meta.env.DEV) {
    const forced = new URLSearchParams(window.location.search).get('day')
    if (forced) return Math.min(Number(forced), TOTAL_DAYS)
  }
  const now = new Date()
  if (now.getFullYear() > ADVENT_YEAR) return TOTAL_DAYS
  return now.getMonth() === 11 ? now.getDate() : 0
}