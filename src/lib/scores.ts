import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'

export async function fetchMyScores(userId: string): Promise<Record<number, number>> {
  const { data, error } = await supabase
    .from('scores')
    .select('day, score')
    .eq('user_id', userId)
  if (error) throw error
  return Object.fromEntries((data ?? []).map((r: any) => [r.day, r.score]))
}

export async function saveScore(user: User, day: number, score: number) {
  const { error } = await supabase.from('scores').insert({
    user_id: user.id,
    username: user.user_metadata?.username ?? user.email,
    day,
    score,
  })
  // 23505 = contrainte unique : le jour a déjà été joué, on ignore
  if (error && error.code !== '23505') throw error
}