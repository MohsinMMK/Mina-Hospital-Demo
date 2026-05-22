# Phase 1 Fix

## Applied fixes
- Middleware admin lookup now checks `admin_users.user_id = auth.users.id` and rejects roles outside `super_admin`/`admin`.
- RLS admin helper now excludes `staff`; added `is_super_admin()` for super-admin-only admin-user management.
- Removed flagged direct patient appointment insert/update policies until server-side validation/mutations exist.
- Removed received-message update policy that allowed receiver to update whole row.
- Booking page now loads same public doctors source as `/doctors` and matches `doctor` query by slug or id.
- Doctor cards now pass stable doctor slug to booking CTA.

## Changed files
- `src/middleware.ts`
- `supabase/migrations/20260522000100_initial_public_contract.sql`
- `src/app/(public)/book-appointment/page.tsx`
- `src/app/(public)/book-appointment/book-appointment-client.tsx`
- `src/components/shared/doctor-card.tsx`

## Validation
- `bun lint` passed.
- `bunx tsc --noEmit` passed.
- `bun run build` passed.

Build warning remains from Next.js: `middleware` file convention deprecated in favor of `proxy`.

## Remaining risks
- Migration not applied against live Supabase in this run.
- `patients` self create/update and `messages` self insert policies still allow direct authenticated writes; left unchanged because reviews only flagged appointment writes and received-message update for Phase 1.
- Admin role granularity remains coarse (`super_admin`/`admin`); JSON permissions are stored but not enforced yet.
