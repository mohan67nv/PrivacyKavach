import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

// Routes that require specific roles
const roleProtectedRoutes: Record<string, string[]> = {
    '/dashboard/ca': ['ca_partner'],
    '/dashboard/ca/clients': ['ca_partner'],
    '/dashboard/team': ['enterprise_owner'],
    '/dashboard/invite-ca': ['enterprise_owner'],
}

// Routes that require authentication
const authRequiredRoutes = ['/dashboard', '/dashboard/vault', '/dashboard/alerts', '/dashboard/settings']

// Routes accessible without auth
const publicRoutes = ['/', '/login', '/register', '/auth/login', '/auth/verify', '/auth/callback']

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Skip public routes
    if (publicRoutes.some(route => pathname === route || pathname.startsWith('/api/') || pathname.startsWith('/u/') || pathname.startsWith('/error/'))) {
        return NextResponse.next()
    }

    // Check for Supabase credentials - skip auth in development without credentials
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
        return NextResponse.redirect(new URL('/error/config', request.url))
    }

    // Create Supabase client. The installed @supabase/ssr version (0.1.0) expects
    // the singular get/set/remove cookie methods -- it silently no-ops (no error,
    // no session) if only getAll/setAll are provided, since those are a later
    // API from @supabase/ssr 0.5+. This must stay in sync with the same shape
    // used in lib/supabase/server.ts.
    let response = NextResponse.next()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({ name, value, ...options })
                    response = NextResponse.next({ request: { headers: request.headers } })
                    response.cookies.set({ name, value, ...options })
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({ name, value: '', ...options })
                    response = NextResponse.next({ request: { headers: request.headers } })
                    response.cookies.set({ name, value: '', ...options })
                },
            },
        }
    )

    // Get session
    const { data: { session } } = await supabase.auth.getSession()

    // Check if route requires auth
    const requiresAuth = authRequiredRoutes.some(route =>
        pathname === route || pathname.startsWith(route + '/')
    )

    if (requiresAuth && !session) {
        // [DEV BYPASS] Allow local UI development without hitting Supabase edge functions/SMS
        if (process.env.NODE_ENV === 'development') {
            return NextResponse.next()
        }

        // Redirect to login
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(loginUrl)
    }

    // Check role-based access
    if (session) {
        // Get user profile with role
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .single()

        const userRole = profile?.role

        // Check if route requires specific role
        for (const [route, allowedRoles] of Object.entries(roleProtectedRoutes)) {
            if (pathname.startsWith(route) && !allowedRoles.includes(userRole)) {
                // Redirect to main dashboard if not authorized
                return NextResponse.redirect(new URL('/dashboard', request.url))
            }
        }

        // Solo owners should not access web dashboard at all
        if (userRole === 'solo' && pathname.startsWith('/dashboard')) {
            // Redirect to mobile-only notice or landing
            return NextResponse.redirect(new URL('/mobile-only', request.url))
        }

        // Staff cannot access admin routes
        if (userRole === 'enterprise_staff') {
            const staffBlockedRoutes = ['/dashboard/team', '/dashboard/settings/billing', '/dashboard/invite-ca']
            if (staffBlockedRoutes.some(route => pathname.startsWith(route))) {
                return NextResponse.redirect(new URL('/dashboard', request.url))
            }
        }
    }

    return response
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
