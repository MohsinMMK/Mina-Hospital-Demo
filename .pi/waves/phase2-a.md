# Phase 2A — Contact form server action

## Result
Implemented contact flow only.

## Changed files
- `src/lib/validation/contact.ts` — shared Zod schema for contact submissions.
- `src/app/(public)/contact/form-state.ts` — serializable form state/types.
- `src/app/(public)/contact/actions.ts` — server action validates input and inserts into `contact_submissions` through Supabase server anon client.
- `src/app/(public)/contact/contact-form.tsx` — accessible action-backed form with pending, field errors, error summary, and success state.
- `src/app/(public)/contact/page.tsx` — wired page to new contact form component.
- `supabase/migrations/20260522000200_contact_submissions_insert_policy.sql` — RLS insert policy for anon/authenticated contact submissions only.
- `progress.md` — task progress and validation notes.

## Validation
- `bun lint` — passed.
- `bunx tsc --noEmit` — failed outside contact scope:
  - `src/app/(public)/book-appointment/actions.ts(80,7)`: `doctor_id` not in typed table insert for `appointment_requests`.
  - `src/app/(public)/book-appointment/actions.ts(107,28)`: `data.id` typed as `never`.
- `bun run build` — failed outside contact scope:
  - `src/app/(public)/book-appointment/book-appointment-client.tsx(351,68)`: `Cannot find name 'timeSlots'`.

## Security notes
- No service-role client used in contact action.
- Contact insert uses `createClient()` from `src/lib/supabase/server.ts`, so browser receives no Supabase secret.
- RLS migration grants public insert only; no public select/update/delete policy added.

## Remaining questions
- Need existing book-appointment type/build failures resolved before full typecheck/build can pass.
- Apply Supabase migration before runtime contact submissions can persist under RLS.
