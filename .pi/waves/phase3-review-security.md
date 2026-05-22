# Phase 3 Security Review — Auth / Session / Admin

## Review Scope
- `src/middleware.ts`
- `src/lib/actions/auth.ts`
- `src/lib/data/admin.ts`
- `src/lib/portal/user.ts`
- `src/lib/auth/redirect.ts`
- `src/app/(portal)/layout.tsx` + `portal-shell.tsx`
- `src/app/(portal)/dashboard/page.tsx`
- `src/app/(admin)/layout.tsx` + `admin-shell.tsx`
- `src/app/(admin)/admin/page.tsx`
- `src/lib/supabase/server.ts`, `client.ts`, `admin.ts`, `config.ts`

## Correct ✓

### Session handling
- Middleware: `supabase.auth.getUser()` called immediately after `createServerClient()` — follows Supabase SSR best practice. No logic between create and getUser. ✓
- Middleware copies refreshed cookies into redirect responses via `redirectWithSessionCookies`. Session cookies survive redirect chain. ✓
- Server component layouts (`portal/layout.tsx`, `admin/layout.tsx`) re-validate auth via `getUser()`. Defense-in-depth: middleware + layout guard. ✓
- Both layouts force `dynamic = "force-dynamic"` — prevents accidental static shell prerender with stale/demo auth state. ✓

### Admin auth
- `src/lib/data/admin.ts` `getAdminAuthState()`: checks `getUser()`, then queries `admin_users` by `user_id` filtered to `["super_admin", "admin"]` roles. ✓
- `requireAdmin()` wraps auth state check with appropriate redirects (unauthenticated → `/login`, forbidden → `/dashboard`). ✓
- Middleware also checks admin_users role — redundant guard, not single point of failure. ✓
- Admin dashboard data reads use normal server client (anon key), not service role. Relies on RLS, not elevated privilege. ✓
- `server-only` directive on `admin.ts` and `supabase/admin.ts` — cannot be tree-shaken into client bundle. ✓

### Logout
- Server action (`"use server"`) in `auth.ts`. ✓
- Calls `supabase.auth.signOut()` then `redirect("/")`. ✓
- No service role client used. ✓
- Wired as form `action` in both portal and admin shells. ✓

### Redirect safety
- `getSafeRedirectPath()` rejects empty, protocol-relative (`//`), and external URLs by comparing parsed origin against a dummy origin. ✓
- Login redirect preserves `request.nextUrl.pathname + search`, passed through `getSafeRedirectPath` only on auth-page bypass path. ✓

### Server/client boundary
- `server.ts` uses `next/headers cookies()` — server-only by construction. ✓
- `client.ts` uses `createBrowserClient` — only usable in browser. ✓
- `admin.ts` uses `createClient` from `@supabase/supabase-js` + service role key + `server-only`. Never exposed. ✓
- User data passed to client shells as serializable props (no tokens, no secrets). ✓
- `admin-shell.tsx` type `AdminProfile` destructures only `displayName`, `email`, `initials`, `roleLabel` inside the client component. ✓

### Unconfigured Supabase handling
- `isSupabaseConfigured()` gates all Supabase calls. ✓
- Portal layout renders unauthenticated demo shell when unconfigured — acceptable for local dev. ✓
- Admin layout redirects to `/login` (then `/dashboard`) when unconfigured — safe: unconfigured env can't have real admin anyway. ✓

## Blocker: None

No critical auth/security blockers found. All paths trace cleanly.

## Notes (non-blocking)

### N1: RLS dependency — operational risk, not code defect
Both middleware and `getAdminAuthState()` query `admin_users` through the anon-key client. That means:
- `admin_users` table **must** have RLS policy allowing authenticated users to `SELECT` their own row by `user_id`.
- Same for `patients` table read in portal layout.

If RLS is not applied, any authenticated user could read any admin row. If RLS is too restrictive (no self-read policy), admins get locked out.

**Mitigation:** Documented in phase3-a as "Unresolved role/RLS questions." Not a code bug — a deployment-time configuration requirement. RLS migration must ship with auth rollout.

### N2: Admin dashboard via anon client — reads patient/doctor/appointment data through RLS
`getAdminDashboardData()` queries `patients`, `doctors`, `appointment_requests` through normal server client. These tables must have RLS policies permitting admin reads.

Same pattern as N1 — operational dependency. Correct architectural choice (least privilege), but deployment must verify RLS.

### N3: Admin shell receives full `AdminProfile` object including `permissions: Json`
`admin/layout.tsx` passes entire `AdminProfile` (from `requireAdmin()`) to `AdminShell`. The client component only uses `displayName`, `email`, `initials`, `roleLabel`, but the full object including `permissions` and `userId` is serialized into the client bundle.

Not a leak of secrets (permissions is app-level JSON, not tokens), but unnecessarily broad. Tighten by passing only the `AdminProfile` subset needed by the shell.

**Location:** `src/app/(admin)/layout.tsx:10` — `admin` variable from `requireAdmin()` passed directly to `<AdminShell admin={admin}>`.

### N4: Middleware admin_users query on every admin route request
Every request to `/admin/*` triggers a `maybeSingle()` query on `admin_users`. Acceptable for now but could benefit from short-lived cookie/session flag to avoid redundant DB hits on rapid navigation.

### N5: Build warning — Next.js middleware → proxy deprecation
`bun run build` emits: `ƒ Proxy (Middleware)` with deprecation notice. Not security-related. Next.js forwards compatibility issue.

## Validation
- `bunx tsc --noEmit`: pass (clean, zero errors)
- `bun run lint`: pass
- `bun run build`: pass (successful, all routes generated)
