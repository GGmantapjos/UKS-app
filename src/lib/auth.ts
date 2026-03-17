import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function getUserProfile() {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect('/login')
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    // Basic fallback if profile strictly doesn't exist yet but user does
    return {
      id: user.id,
      full_name: user.user_metadata.full_name || 'User',
      role: 'siswa' // default
    }
  }

  return profile
}
