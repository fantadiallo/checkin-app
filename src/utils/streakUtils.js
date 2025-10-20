import { supabase } from '../lib/supabaseClient'


/**
 * Calculates the shared streak between two users in a pair.
 * @param {string} pairId - The pair ID.
 * @returns {Promise<number>} The current shared streak count.
 */
export async function calculateSharedStreak(pairId) {
  // fetch last 30 days of check-ins
  const { data, error } = await supabase
    .from('checkins')
    .select('user_id, date')
    .eq('pair_id', pairId)
    .order('date', { ascending: false })
    .limit(60)

  if (error) throw new Error(error.message)
  if (!data || data.length === 0) return 0

 const byDate = data.reduce((acc, c) => {
    if (!acc[c.date]) acc[c.date] = new Set()
    acc[c.date].add(c.user_id)
    return acc
  }, {})

 const dates = Object.keys(byDate).sort((a, b) => (a < b ? 1 : -1))

  let streak = 0
  const today = new Date()
  let currentDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))

  for (const d of dates) {
    const day = new Date(d + 'T00:00:00Z')
    if (Math.abs(currentDay - day) / (1000 * 60 * 60 * 24) > 1) break // gap
    if (byDate[d].size === 2) {
      streak++
      currentDay.setUTCDate(currentDay.getUTCDate() - 1)
    } else break
  }

  return streak
}
