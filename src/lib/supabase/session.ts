import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // refreshing the auth token
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Allow public routes without auth
  const publicPaths = ['/login', '/register', '/confirm', '/api/cron', '/api/webhooks']
  const isPublicPath = publicPaths.some(p => pathname.startsWith(p))

  // Protected routes check
  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    const redirectRes = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((c) => redirectRes.cookies.set(c.name, c.value))
    return redirectRes
  }

  // Redirect to appropriate landing page if logged in and accessing auth routes
  if (user && (pathname === '/login' || pathname === '/register')) {
    // Query profile role from database instead of using env-based email matching
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isTamu = profile?.role === 'tamu'
    const url = request.nextUrl.clone()
    url.pathname = isTamu ? '/tamu' : '/dashboard'
    const redirectRes = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((c) => redirectRes.cookies.set(c.name, c.value))
    return redirectRes
  }

  // RBAC: restrict tamu users to /tamu only
  if (user && !isPublicPath && !pathname.includes('_next')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'tamu' && pathname !== '/tamu') {
      const url = request.nextUrl.clone()
      url.pathname = '/tamu'
      const redirectRes = NextResponse.redirect(url)
      supabaseResponse.cookies.getAll().forEach((c) => redirectRes.cookies.set(c.name, c.value))
      return redirectRes
    }
  }

  return supabaseResponse
}

