# Phase 3 Fix Report

## Changes Applied

### Fix 1: Narrow AdminShell props (Security N3)
**File:** `src/app/(admin)/layout.tsx`

Previously: entire `AdminProfile` object (including `id`, `userId`, `role`, `permissions: Json`) passed to client-side `AdminShell`. Now only `displayName`, `email`, `initials`, `roleLabel` passed — the exact fields `AdminShell` uses.

Reduces unnecessary serialization of internal admin data to client bundle.

### Fix 2: Admin avatar brand color (UX N2)
**File:** `src/app/(admin)/admin-shell.tsx`

`AvatarFallback` `bg-[#3b82f6]` → `bg-[#2853aa]`. Consistent with portal sidebar avatar and all other brand-colored elements.

---

## Fixes Evaluated, Not Applied

### UX N1: Portal layout redirect loses return path
**Files:** `src/app/(portal)/layout.tsx`, `src/app/(portal)/dashboard/page.tsx`

These are defense-in-depth auth re-checks (middleware is primary guard). Getting current pathname in a Next.js App Router layout server component requires fragile reliance on internal headers (`x-invoke-path`). Not worth the hack — middleware already handles redirect+path for the normal code path. Layout redirect only fires in edge cases (middleware bypass) where the exact return path is non-critical.

---

## Validation

| Check | Result |
|---|---|
| `bunx tsc --noEmit` | ✅ Pass (0 errors) |
| `bun lint` | ✅ Pass (0 warnings) |
| `bun run build` | ✅ Pass (all routes generated) |

---

## Remaining Risks (from review, unaddressed)

| Risk | Severity | Notes |
|---|---|---|
| **RLS dependency** — `admin_users`, `patients`, `appointment_requests` tables need correct RLS policies. Without them: admin access blocked or data leaked. | **High** | Operational/deployment concern. RLS migration must ship with auth rollout. Not a code defect. |
| **`messages.receiver_id`** references `patients.id` not `auth.users.id` | Medium | Schema design decision. Must be verified against actual Supabase schema. |
| **Middleware `admin_users` query on every admin request** | Low | Perf optimization for later. |
| **Google OAuth button decorative only** | Low | Pre-existing. User confusion if clicked. |
| **Blog nav link 404** | Low | Pre-existing (header links to `/blog`, no route exists). Not Phase 3 regression. |
| **N5: build middleware proxy deprecation** | Info | Next.js 16 forwards-compat warning. No action needed now. |
