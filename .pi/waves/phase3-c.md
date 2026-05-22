# Phase 3C — Admin protected layout/dashboard data

## Implemented
- Converted admin layout to server-protected wrapper using Supabase auth plus `admin_users.user_id` lookup.
- Split admin UI into client shell fed by real admin identity from server.
- Added shared logout server action and wired admin logout form.
- Replaced mock dashboard stats, appointment list, and top doctors with Supabase-backed admin reads.
- Added missing admin route shells so sidebar links no longer 404.

## Changed files
- `src/app/(admin)/layout.tsx` — server admin guard, dynamic rendering.
- `src/app/(admin)/admin-shell.tsx` — client nav/sidebar shell with real admin profile and logout.
- `src/app/(admin)/admin/page.tsx` — live dashboard from protected tables.
- `src/app/(admin)/admin/section-shell.tsx` — shared placeholder shell for admin nav destinations.
- `src/app/(admin)/admin/doctors/page.tsx` — doctors route shell.
- `src/app/(admin)/admin/appointments/page.tsx` — appointments route shell.
- `src/app/(admin)/admin/patients/page.tsx` — patients route shell.
- `src/app/(admin)/admin/blog/page.tsx` — blog route shell.
- `src/app/(admin)/admin/settings/page.tsx` — settings route shell.
- `src/lib/actions/auth.ts` — shared logout action.
- `src/lib/data/admin.ts` — admin auth/profile/dashboard read helpers.

## Data model assumptions
- Admin identity source is `admin_users.user_id = auth.users.id`.
- Admin access allows only `super_admin` and `admin`; `staff` cannot enter admin area.
- Admin dashboard reads through normal Supabase server client/RLS, not service role.
- Dashboard stats use `patients`, active `doctors`, and public intake `appointment_requests`.
- Doctor department label uses `doctors.department_id -> departments.id` relation.
- Public booking intake remains in `appointment_requests`; authenticated portal appointments remain separate in `appointments`.

## Validation
- Passed: `bunx tsc --noEmit --pretty false`.
- Passed: `bun lint`.
- Failed: `bun run build` due pre-existing portal type error outside Phase 3C admin scope:
  - `src/app/(portal)/layout.tsx:20:20 Type error: Property 'portalUser' does not exist on type 'IntrinsicAttributes & PortalShellProps'.`
- Build also still emits existing Next.js `middleware` to `proxy` deprecation warning.

## Unresolved risks
- Supabase migrations were not applied/smoked against live database here.
- Admin CRUD screens are route shells only; no mutation UI added.
- Dashboard counts depend on RLS policies and `appointment_requests` migration existing in target database.
- Build remains blocked by portal code; portal untouched per task constraint.
