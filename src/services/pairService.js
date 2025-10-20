import { supabase } from '../lib/supabaseClient'

export async function createPair(goal) {
  const { data, error } = await supabase.rpc('create_pair', { p_goal: goal })
  if (error) throw new Error(error.message)
  return data
}

export async function acceptPair(inviteCode) {
  const { data, error } = await supabase.rpc('accept_pair', { p_invite_code: inviteCode })
  if (error) throw new Error(error.message)
  return data
}

export async function getMyPair() {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('pairs')
    .select('id, goal, user_a, user_b')
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

export async function updatePairGoal(pairId, goal) {
  const { error } = await supabase.from('pairs').update({ goal }).eq('id', pairId)
  if (error) throw new Error(error.message)
}
