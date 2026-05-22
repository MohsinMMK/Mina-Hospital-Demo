# Phase 3B — Portal protected layout/dashboard data

## Implemented

- Replaced remaining portal mock identity with server-fetched Supabase auth user plus `patients` profile when present.
- Centralized portal user display fallback in `src/lib/portal/user.ts`.
- Kept protected portal layout UX: sidebar, mobile sheet, breadcrumb, avatar, logout form, dynamic protected route rendering.
- Replaced dashboard mock appointments, records, unread messages, and billing amount with Supabase-backed reads where schema exists.
- Added guarded empty states for missing `patients` row and absent billing data model.
- Added missing portal route shells so nav/quick-action links no longer 404.
- Did not edit admin files.

## Changed files

- `src/app/(portal)/layout.tsx` — server auth/profile lookup, dynamic protected layout, real portal user passed into shell.
- `src/app/(portal)/portal-shell.tsx` — client portal chrome using real user props, safer active-route matching, accessible nav/avatar controls.
- `src/app/(portal)/dashboard/page.tsx` — live patient dashboard reads from Supabase-backed patient tables.
- `src/lib/portal/user.ts` — portal user display helper and patient profile type.
- `src/components/portal/portal-placeholder-page.tsx` — shared protected route shell for incomplete portal sections.
- `src/app/(portal)/appointments/page.tsx` — appointments nav route shell.
- `src/app/(portal)/appointments/new/page.tsx` — appointment booking quick-action route shell, wired to public booking flow.
- `src/app/(portal)/medical-records/page.tsx` — medical records nav route shell.
- `src/app/(portal)/billing/page.tsx` — billing nav route shell.
- `src/app/(portal)/messages/page.tsx` — messages nav route shell.
- `src/app/(portal)/profile/page.tsx` — profile nav route shell.
- `.pi/waves/phase3-b.md` — this implementation report.

## Data model assumptions

- Patient portal identity source is `auth.users`, enriched by `patients` where `patients.user_id = auth.users.id`.
- Patient-scoped tables use `patients.id`, not `auth.users.id`, for `appointments.patient_id`, `medical_records.patient_id`, and `messages.receiver_id`.
- Appointment doctor labels come from `appointments.doctor_id -> doctors.id`; specialty labels come from `appointments.department_id` or `doctors.department_id -> departments.id`.
- Dashboard only shows upcoming appointments where `appointment_date >= today`, ordered by date then time.
- No billing table exists in generated `Database` types, so fake outstanding bill amount was removed and billing UI shows pending data connection.
- If Supabase is not configured, local/demo mode renders protected portal shell with empty data instead of calling env-dependent Supabase clients.

## Validation

- `bunx tsc --noEmit` — pass.
- `bun run lint` — pass.
- `bun run build` — pass.
  - Build warning remains: Next.js says `middleware` convention is deprecated in favor of `proxy`.

## Unresolved risks

- Supabase/RLS smoke not run; no live credentials in task environment.
- If account registration does not create matching `patients` rows, dashboard cannot show patient-scoped appointments, records, or messages.
- Portal route shells are nav-correct only; full appointments/records/billing/messages/profile workflows remain future work.
- Message sender/receiver semantics assumed patient IDs; schema has no FK to confirm.
- `plan.md` requested by task was not present in repository; `context.md` was read.
