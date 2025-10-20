import { supabase } from '../lib/supabaseClient'
import { getDayIndex } from '../utils/dateUtils'

export async function getTodayMessage() {
  const dayIndex = getDayIndex()
  const { data, error } = await supabase
    .from('daily_messages')
    .select('*')
    .eq('day_index', dayIndex)
    .single()

  if (error) throw new Error(error.message)
  return data
}
