import { supabase } from '../lib/supabaseClient'

export async function ensureProfile(userId) {
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId }, { onConflict: 'id' })
  if (error) console.error('Error ensuring profile:', error.message)
}

export async function getProfile() {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name, timezone, notify_hour')
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

export async function updateProfile(payload) {
  const { error } = await supabase.from('profiles').update(payload).eq('id', (await supabase.auth.getUser()).data.user.id)
  if (error) throw new Error(error.message)
}

