import { supabase } from '../lib/supabaseClient'
import { getUTCDateString } from '../utils/dateUtils'

export async function getTodayCheckins(pairId) {
  const date = getUTCDateString()
  const { data, error } = await supabase
    .from('checkins')
    .select('user_id, mood, note, action_done, action_note')
    .eq('pair_id', pairId)
    .eq('date', date)

  if (error) throw new Error(error.message)
  return data
}

export async function submitCheckin(pairId, userId, mood, note, actionDone, actionNote) {
  const date = getUTCDateString()
  const { error } = await supabase
    .from('checkins')
    .upsert(
      {
        pair_id: pairId,
        user_id: userId,
        date,
        mood,
        note: note || null,
        action_done: !!actionDone,
        action_note: actionNote || null,
      },
      { onConflict: 'pair_id,user_id,date' }
    )
  if (error) throw new Error(error.message)
}
