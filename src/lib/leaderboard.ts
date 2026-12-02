// src/lib/leaderboard.ts
import { supabase } from './supabase'

export interface LeaderboardRow {
  user_id: string
  username: string
  total: number
  days_played: number
}

export interface RankedRow extends LeaderboardRow {
  rank: number
}

export async function fetchLeaderboard(): Promise<RankedRow[]> {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('user_id, username, total, days_played')
    .order('total', { ascending: false })
    .order('username', { ascending: true })
  if (error) throw error

  // Classement « à égalité » : 100, 90, 90, 80 → rangs 1, 2, 2, 4
  const rows = (data ?? []) as LeaderboardRow[]
  return rows.map((row, i) => ({
    ...row,
    rank: i > 0 && row.total === rows[i - 1].total ? 0 : i + 1,
  })).reduce<RankedRow[]>((acc, row, i) => {
    acc.push({ ...row, rank: row.rank === 0 ? acc[i - 1].rank : row.rank })
    return acc
  }, [])
}