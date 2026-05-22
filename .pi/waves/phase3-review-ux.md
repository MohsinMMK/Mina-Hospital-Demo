# Phase 3 UX/Runtime Review

## Verdict: No Blockers

Build, types, lint all pass. Protected layouts guard correctly. All route shells wired, no 404s.

---

## Correct (verified)

- **Build**: `bun run build` passes. All routes compile. Build output confirms portal routes, admin routes, and public routes all present.
- **Types**: `bunx tsc --noEmit` passes (0 errors).
- **Lint**: `bun lint` passes (0 warnings).
- **Phase 3C portal type error resolved**: `Property 'portalUser' does not exist on type 'IntrinsicAttributes & PortalShellProps'` — no longer present. Build clean.

### Middleware (`src/middleware.ts`)
- Portal routes (`/dashboard`, `/appointments`, `/medical-records`, `/billing`, `/messages`, `/profile`) → unauthenticated users redirected to `/login?redirect=<path>`.
- Admin routes (`/admin`) → unauthenticated → `/login`; authenticated non-admin → `/dashboard`.
- Auth routes (`/login`, `/register`) → authenticated users redirected away to safe target.
- Cookie forwarding: `withSessionCookies` copies refreshed Supabase cookies to redirect responses.
- `isSupabaseConfigured()` short-circuit: no env → middleware passes through. Local dev safe.
- `getSafeRedirectPath` prevents open-redirect (validates path-only, same-origin).

### Portal Layout (`src/app/(portal)/layout.tsx`)
- `dynamic = "force-dynamic"` — no static shell leakage.
- Unconfigured Supabase → renders `PortalShell` with fallback `getPortalUser(null, null)`. No crash.
- Configured Supabase → `supabase.auth.getUser()` → null user → `redirect("/login")`.
- Fetches `patients` row by `user_id`. Passes through `getPortalUser`.
- `PortalShell` receives `portalUser` + `logoutAction` as props.

### Admin Layout (`src/app/(admin)/layout.tsx`)
- `dynamic = "force-dynamic"`.
- `requireAdmin()` from `src/lib/data/admin.ts` handles all states:
  - Unconfigured → `/login?redirect=/admin`
  - Unauthenticated → `/login?redirect=/admin`
  - Forbidden (no admin_users row / wrong role) → `/dashboard`
  - Authorized → returns `AdminProfile`.

### Route Shells — all present, no 404s

**Portal** (7 pages):
| Route | File | Status |
|---|---|---|
| `/dashboard` | `src/app/(portal)/dashboard/page.tsx` | Live data |
| `/appointments` | `src/app/(portal)/appointments/page.tsx` | Placeholder shell |
| `/appointments/new` | `src/app/(portal)/appointments/new/page.tsx` | Placeholder, links to public booking |
| `/medical-records` | `src/app/(portal)/medical-records/page.tsx` | Placeholder shell |
| `/billing` | `src/app/(portal)/billing/page.tsx` | Placeholder shell |
| `/messages` | `src/app/(portal)/messages/page.tsx` | Placeholder shell |
| `/profile` | `src/app/(portal)/profile/page.tsx` | Placeholder shell |

**Admin** (6 pages):
| Route | File | Status |
|---|---|---|
| `/admin` | `src/app/(admin)/admin/page.tsx` | Live data |
| `/admin/doctors` | `src/app/(admin)/admin/doctors/page.tsx` | Placeholder shell |
| `/admin/appointments` | `src/app/(admin)/admin/appointments/page.tsx` | Placeholder shell |
| `/admin/patients` | `src/app/(admin)/admin/patients/page.tsx` | Placeholder shell |
| `/admin/blog` | `src/app/(admin)/admin/blog/page.tsx` | Placeholder shell |
| `/admin/settings` | `src/app/(admin)/admin/settings/page.tsx` | Placeholder shell |

All sidebar navigation links in `PortalShell` and `AdminShell` resolve to existing pages.

### Auth Flow
- **Login form** (`src/app/(auth)/login/login-form.tsx`): uses `useActionState` + `loginAction`. Validates via Zod. Calls `supabase.auth.signInWithPassword`. Redirects on success.
- **Register form** (`src/app/(auth)/register/register-form.tsx`): uses `useActionState` + `registerAction`. Validates via Zod. Calls `supabase.auth.signUp` with `emailRedirectTo`. Auto-redirects if session returned (email confirmation disabled), else shows "check email" message.
- **Logout** (`src/lib/actions/auth.ts`): server action. Calls `supabase.auth.signOut()`, redirects to `/`.

### Portal Dashboard (`src/app/(portal)/dashboard/page.tsx`)
- Server component. Fetches auth user + patient profile.
- If no patient row → shows "profile not linked" card, empty data.
- If patient row → queries `appointments` (upcoming), `medical_records` (recent), `messages` (unread count).
- Doctor/specialty names resolved via separate `doctors` + `departments` lookups.
- Billing card shows "not connected" message (no billing table).

### Admin Dashboard (`src/app/(admin)/admin/page.tsx`)
- Server component with `dynamic = "force-dynamic"`.
- Calls `getAdminDashboardData` which does redundant auth check (safe).
- Stats: totalPatients, activeDoctors, pendingRequests, todaysRequests — all from Supabase.
- Recent requests + top doctors grid.
- Errors displayed in yellow warning card.

---

## Notes (non-blockers)

### N1: Portal layout redirect loses return path
`src/app/(portal)/layout.tsx:30` → `redirect("/login")` — does not pass current path as `?redirect=` param. After login, user lands on `/dashboard` (default), not the originally requested portal page. Same pattern in `dashboard/page.tsx:106`.

**Impact**: Minor UX friction. Not a blocker — user already navigated to portal intentionally.

### N2: Admin avatar fallback uses `#3b82f6` instead of `#2853aa`
`src/app/(admin)/admin-shell.tsx:98` → `<AvatarFallback className="bg-[#3b82f6] text-white">`. Portal equivalent at `portal-shell.tsx:50` uses `bg-[#2853aa]`. CSS primary variable is `#2853aa`.

**Impact**: Visual inconsistency in admin sidebar avatar. No functional impact.

### N3: Redundant auth checks in dashboard data fetchers
Both `getDashboardData` (portal) and `getAdminDashboardData` (admin) repeat auth verification that layouts already performed. Each causes extra `supabase.auth.getUser()` + DB query.

**Impact**: Two extra round-trips per dashboard load. Acceptable for Phase 3. Can optimize later.

### N4: Google OAuth button decorative only
Login and register forms have a "Continue with Google" button with no `onClick` handler, no Supabase OAuth provider configured. Purely decorative.

**Impact**: User confusion if they try to click it. Not a runtime error.

### N5: Blog route in public header links to `/blog`
Public header navigation includes `{ name: "Blog", href: "/blog" }` (`src/components/layout/header.tsx:33`). No `/blog` route page exists in the app. This is pre-existing (not Phase 3), but means the blog nav link will 404.

**Impact**: Pre-existing issue, not Phase 3 regression. Noted for awareness.

### N6: Supabase unconfigured mode shows portal/admin shells without real auth
When `isSupabaseConfigured()` returns false, portal layout renders with `getPortalUser(null, null)` (displays "Patient" with initials "PA"), and admin layout redirects to login. This is by design for local dev.

**Impact**: Expected behavior. Documented.

---

## RLS / Supabase Runtime Risks (unverified — no live DB access)

These are dependency risks that cannot be tested without Supabase credentials:

1. **`admin_users` RLS**: Middleware + layout + dashboard all query `admin_users` table with anon key. Must have RLS policy allowing authenticated users to read their own `user_id` row. Without it, admin access blocked entirely.
2. **`patients` RLS**: Portal layout reads `patients` by `user_id`. Must allow authenticated users to read their own row.
3. **`appointment_requests` table**: Admin dashboard queries this table. Migration must exist in target DB.
4. **`messages.receiver_id`**: Portal dashboard queries `messages` where `receiver_id = patient.id`. Schema assumes `receiver_id` references `patients.id`, not `auth.users.id`.

---

## Summary

| Category | Status |
|---|---|
| Build | ✅ Pass |
| TypeScript | ✅ Pass |
| Lint | ✅ Pass |
| Protected portal layout | ✅ Guarded |
| Protected admin layout | ✅ Guarded |
| Portal route shells | ✅ All 7 present |
| Admin route shells | ✅ All 6 present |
| Login/Register/Logout flow | ✅ Wired |
| Navigation regressions | ✅ None |
| Blockers | ❌ Zero |
