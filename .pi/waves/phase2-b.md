# Phase 2B — Appointment booking submission

Implemented public hybrid appointment request flow.

## Changes
- Added server action for public booking submissions: `src/app/(public)/book-appointment/actions.ts`.
- Added Zod appointment validation: `src/lib/validation/appointment.ts`.
- Added shared booking slot/date helpers: `src/lib/data/appointments.ts`.
- Updated booking client form to post selected doctor/date/time plus patient details, show pending/success/error states, and render field errors accessibly.
- Added `appointment_requests` migration for anonymous booking intake without requiring `patients.user_id`.
- Updated Supabase `Database` type with `appointment_requests`.

## Persistence model
- Public users do not need login.
- Server action validates hidden doctor/date/time against same public doctor source/fallback used by doctors and booking pages.
- Writes use server-only Supabase service role after validation.
- No public RLS insert policy added; admins only can manage request rows.
- If live doctor UUID exists, request stores `doctor_id`; fallback/non-UUID doctors store `doctor_id = null` plus doctor slug/name/specialty snapshot.

## Validation
- `bun lint` passed.
- `bunx tsc --noEmit` passed.
- `bun run build` passed.
- `bun build` fails as wrong command for this repo: Bun bundler reports `Missing entrypoints`; package script requires `bun run build`.

## Files changed by this task
- `src/app/(public)/book-appointment/actions.ts`
- `src/app/(public)/book-appointment/book-appointment-client.tsx`
- `src/lib/data/appointments.ts`
- `src/lib/validation/appointment.ts`
- `src/types/database.ts`
- `supabase/migrations/20260522000200_public_appointment_requests.sql`
- `progress.md`
- `.pi/waves/phase2-b.md`

## Remaining questions
- Need deploy/apply new Supabase migration before live submissions can persist.
- Need admin UI or workflow later to review/convert `appointment_requests` into confirmed appointments/patient records.
