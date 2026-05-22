# Phase 2C Findings

## Implemented
- Login form now submits to server action with Zod validation and Supabase `signInWithPassword`.
- Register form now submits to server action with Zod validation and Supabase `signUp`.
- Safe redirect helper restricts auth redirects to local relative paths.
- Auth forms now expose accessible error summaries, field errors, pending button labels, and success/status regions.
- Supabase env readiness guard prevents auth actions from crashing when local credentials are absent.

## Changed files
- `src/lib/auth/redirect.ts` — safe auth redirect helper.
- `src/lib/supabase/config.ts` — Supabase public env readiness helper.
- `src/lib/validation/auth.ts` — login/register Zod schemas.
- `src/app/(auth)/login/actions.ts` — login server action.
- `src/app/(auth)/login/login-form.tsx` — client login form with `useActionState`.
- `src/app/(auth)/login/page.tsx` — page wired to login form and redirect param.
- `src/app/(auth)/register/actions.ts` — registration server action.
- `src/app/(auth)/register/register-form.tsx` — client register form with `useActionState`.
- `src/app/(auth)/register/page.tsx` — page wired to register form and redirect param.
- `progress.md` — progress tracker update.

## Validation
- `bunx tsc --noEmit` — passed.
- `bun lint` — passed.
- `bun run build` — passed. Warning remains: Next.js middleware convention deprecated in favor of proxy.
- `bun build` — failed because it invokes Bun bundler directly: `Missing entrypoints`; package script build works with `bun run build`.

## Remaining questions / risks
- `plan.md` missing; implementation used `final-plan.md` Phase 2 guidance.
- Register stores full name/phone in Supabase auth metadata only. No `patients` row insert added because portal/admin data work is out of scope.
- Email confirmation behavior depends on Supabase project settings. If confirmation enabled, register returns check-email status; if disabled, action redirects to safe target.
- Google OAuth buttons remain non-functional visual buttons; provider flow not added in Phase 2C scope.
