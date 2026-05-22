import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { getSafeRedirectPath } from "@/lib/auth/redirect"
import { isSupabaseConfigured } from "@/lib/supabase/config"

const PORTAL_ROUTES = [
  "/dashboard",
  "/appointments",
  "/medical-records",
  "/billing",
  "/messages",
  "/profile",
]

const ADMIN_ROUTES = ["/admin"]
const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/verify"]

function getRedirectPath(request: NextRequest) {
  return `${request.nextUrl.pathname}${request.nextUrl.search}`
}

function withSessionCookies(response: NextResponse, sessionResponse: NextResponse) {
  sessionResponse.cookies.getAll().forEach(({ name, value, ...options }) => {
    response.cookies.set(name, value, options)
  })

  return response
}

function redirectWithSessionCookies(url: URL, sessionResponse: NextResponse) {
  return withSessionCookies(NextResponse.redirect(url), sessionResponse)
}

/**
 * Calls the internal auth validation API route.
 * The API route validates the session against Supabase and returns user/admin info.
 * This keeps Supabase SDK calls out of the Edge Runtime.
 */
async function validateSessionViaProxy(
  request: NextRequest
): Promise<{ hasSession: boolean; isAdmin: boolean }> {
  try {
    const url = new URL("/api/auth/session", request.url)
    const response = await fetch(url, {
      headers: { cookie: request.headers.get("cookie") || "" },
    })

    if (!response.ok) {
      return { hasSession: false, isAdmin: false }
    }

    const data = await response.json()
    return {
      hasSession: data.hasSession ?? false,
      isAdmin: data.isAdmin ?? false,
    }
  } catch {
    return { hasSession: false, isAdmin: false }
  }
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Skip auth if Supabase is not configured (development without credentials)
  if (!isSupabaseConfigured()) {
    return supabaseResponse
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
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

  // Refresh the session (reads cookies, refreshes tokens if needed).
  // This is lightweight — no external Supabase call.
  const {
    data: { session },
  } = await supabase.auth.getSession()

  const pathname = request.nextUrl.pathname
  const loginRedirect = request.nextUrl.clone()
  loginRedirect.pathname = "/login"
  loginRedirect.searchParams.set("redirect", getRedirectPath(request))

  const isPortalRoute = PORTAL_ROUTES.some((route) => pathname.startsWith(route))
  const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route))
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route))

  // For protected routes, validate session via internal API proxy.
  // This avoids calling Supabase SDK directly from Edge Runtime.
  if (isPortalRoute || isAdminRoute) {
    const { hasSession, isAdmin } = await validateSessionViaProxy(request)

    if (!hasSession) {
      return redirectWithSessionCookies(loginRedirect, supabaseResponse)
    }

    if (isAdminRoute && !isAdmin) {
      return redirectWithSessionCookies(new URL("/dashboard", request.url), supabaseResponse)
    }
  }

  // Redirect authenticated users away from auth pages.
  if (session && isAuthRoute) {
    const redirectPath = getSafeRedirectPath(request.nextUrl.searchParams.get("redirect"))
    return redirectWithSessionCookies(new URL(redirectPath, request.url), supabaseResponse)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
