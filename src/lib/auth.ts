import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

/**
 * Request-scoped profile lookup.
 * `cache()` dedupes the auth + profile round-trips when a layout and page
 * (or several guards) call this during the same render pass.
 */
export const getUserProfile = cache(async () => {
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
    // Profile missing is a provisioning error — log and redirect to login
    // instead of silently falling back to 'siswa' which masks the problem
    console.error(
      `[auth] Profile not found for user ${user.id} (${user.email}). ` +
      `Profile error: ${profileError?.message || 'no profile row'}. ` +
      `Redirecting to login.`
    )
    redirect('/login')
  }

  return profile
})

/**
 * Guard helper: verifies that the current user has one of the allowed roles.
 * Redirects unauthorized users to their appropriate landing page.
 * 
 * Usage: `const profile = await requireRole('admin', 'guru');`
 */
export async function requireRole(...allowedRoles: string[]) {
  const profile = await getUserProfile()

  if (!allowedRoles.includes(profile.role)) {
    // Redirect to appropriate landing based on actual role
    if (profile.role === 'tamu') {
      redirect('/tamu')
    } else if (profile.role === 'siswa') {
      redirect('/siswa')
    } else {
      redirect('/dashboard')
    }
  }

  return profile
}

/**
 * API route guard: verifies role without redirect (returns null if unauthorized).
 * Use in API route handlers where redirect doesn't make sense.
 */
export async function requireRoleApi(...allowedRoles: string[]) {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return null
  }
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || !allowedRoles.includes(profile.role)) {
    return null
  }

  return profile
}
