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

  // Protected routes check
  if (
    !user &&
    !pathname.startsWith('/login') &&
    !pathname.startsWith('/register')
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirect to appropriate landing page if logged in and accessing auth routes
  if (user && (pathname === '/login' || pathname === '/register')) {
    const isTamu = user.email === 'tamu@sekolah.id';
    const url = request.nextUrl.clone()
    url.pathname = isTamu ? '/tamu' : '/dashboard'
    return NextResponse.redirect(url)
  }

  // Basic RBAC checking at the edge using app_metadata or raw JWT handling
  // If the user is logged in and trying to access a protected route
  if (user && !pathname.startsWith('/login') && !pathname.startsWith('/register')) {
    // We try to extract role from user_metadata. If it's there (we can set it during login), great.
    // Otherwise we need to let the page load and handle it, BUT for critical isolation of tamu/siswa:
    // Let's check if the email gives it away (tamu@sekolah.id) -> extremely safe for demo
    const isTamu = user.email === 'tamu@sekolah.id';
    
    // Guest MUST use /tamu and cannot enter /dashboard or other admin areas
    if (isTamu && pathname !== '/tamu' && !pathname.startsWith('/api') && !pathname.includes('_next')) {
      const url = request.nextUrl.clone()
      url.pathname = '/tamu'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
