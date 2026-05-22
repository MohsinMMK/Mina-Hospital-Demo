# Phase 3A — Auth/session/admin core

## Implemented

- Updated Supabase SSR middleware session flow:
  - `supabase.auth.getUser()` remains immediately after `createServerClient()`.
  - Redirect responses now copy refreshed Supabase cookies from middleware response.
  - Login redirects preserve original pathname + search string.
  - Auth-page redirect uses sanitized `redirect` target.
- Confirmed admin authorization source as `admin_users.user_id = auth.users.id`.
- Replaced hard-coded portal/admin layout users with server-fetched auth identity and client shell renderers.
- Added layout-level admin recheck, not only middleware guard.
- Added safe logout server action using Supabase `signOut()` then public `/` redirect.
- Forced protected layouts dynamic to avoid static protected shell output.

## Files changed by this worker

- `src/middleware.ts`
- `src/lib/actions/auth.ts`
- `src/app/(portal)/layout.tsx`
- `src/app/(portal)/portal-shell.tsx`
- `src/app/(admin)/layout.tsx`
- `src/app/(admin)/admin-shell.tsx`

## Auth decisions

- Supabase unconfigured mode remains allowed for local/demo builds; layouts show development fallback identity instead of calling env-dependent clients.
- Patient portal allows any authenticated user; portal identity prefers `patients.full_name/email`, then auth metadata, then auth email.
- Admin access requires row in `admin_users` where `user_id = user.id` and `role` is `super_admin` or `admin`.
- Logout is shared server action; no service-role client used.
- No admin client imported into Client Components.

## Validation

- `bun lint` — pass.
- `bunx tsc --noEmit` — pass.
- `bun run build` — pass.

## Unresolved role/RLS questions

- RLS smoke not run: no local/remote Supabase credentials available in task environment.
- `admin_users` RLS must allow authenticated admins to read their own admin row by `user_id`; otherwise middleware/layout will deny admin.
- Patient row creation remains outside this phase; portal layout falls back when `patients` row does not exist.
- Non-admin staff roles beyond `super_admin`/`admin` remain undefined.
