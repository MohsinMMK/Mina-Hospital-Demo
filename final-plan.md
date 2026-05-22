# Final 5-Phase Implementation Plan

## Source artifacts read

- `research/external-evidence.md` — official Next.js/Supabase/Playwright/Vitest evidence for production roadmap.
- `research/local-context.md` — repo audit: Supabase surface, forms, auth middleware, mock portal/admin, tests, infra gaps.

## Current repo baseline

- Next.js App Router, TypeScript strict, Bun scripts: `dev`, `build`, `start`, `lint` only.
- Supabase clients exist:
  - `src/lib/supabase/client.ts` browser anon client.
  - `src/lib/supabase/server.ts` server anon client with cookie bridge.
  - `src/lib/supabase/admin.ts` service-role client; server-only use required.
- Only live DB read found: client-side doctors fetch in `src/app/(public)/doctors/page.tsx`.
- Most domain data hard-coded in public pages, portal, admin.
- Forms exist but no submit handlers/actions: login, register, contact, book appointment.
- Middleware protects portal/admin routes, but admin check likely mismatches schema: code uses `admin_users.id = user.id`; documented schema says `admin_users.user_id`.
- Portal/admin layouts show hard-coded users; logout no handler.
- Missing protected routes referenced by nav/middleware.
- No tests, no typecheck script, no migrations/schema/types found.
- Infra cleanup needed: map API placeholder, image allowlist, brand palette drift, default README, dead nav links, mock data.

---

# Phase 1 — Data foundation + public reads

## Goal

Move public hospital data from duplicated static arrays toward typed Supabase-backed access, while preserving safe fallbacks and SEO/perf.

## Scope

1. Define database contract and migrations.
2. Enable RLS on public exposed tables.
3. Add typed Supabase clients.
4. Add shared read layer for public doctors/departments/locations/services.
5. Convert highest-value public reads to Server Components where practical.

## Likely files

- New:
  - `supabase/migrations/*.sql`
  - `src/types/database.ts` or `src/lib/supabase/database.types.ts`
  - `src/lib/data/doctors.ts`
  - `src/lib/data/departments.ts`
  - `src/lib/data/locations.ts`
- Edit:
  - `src/lib/supabase/client.ts`
  - `src/lib/supabase/server.ts`
  - `src/lib/supabase/admin.ts`
  - `src/app/(public)/doctors/page.tsx`
  - `src/app/(public)/services/page.tsx`
  - `src/app/(public)/services/[slug]/page.tsx`
  - `src/components/sections/specialists.tsx`
  - `src/components/shared/doctor-card.tsx`
  - `next.config.ts` if Supabase Storage host differs.

## Implementation notes

- Start with schema from project docs: `departments`, `doctors`, `locations`; keep `appointments`, `patients`, `contact_submissions`, `admin_users` ready for later phases.
- Add indexes for common filters:
  - `doctors(is_active, is_featured)`
  - `doctors(department_id)`
  - `departments(slug, is_active)`
  - `locations(slug, is_active)`
- RLS:
  - public `SELECT` for active doctors/departments/locations only.
  - no public write policies yet except later contact/appointment paths via server actions.
- Type Supabase clients generically using generated DB type.
- Prefer Server Component public reads. Avoid browser fetch unless interactive filtering requires client state.
- Keep static fallback during migration so public UI survives missing env/local Supabase.
- Avoid importing `admin.ts` into any Client Component.

## Validation gate

- `bun lint`
- `bun run typecheck` after script added, or `bunx tsc --noEmit` before script exists.
- Public pages load with env present and env absent.
- Doctors page no untyped `Record<string, unknown>` mapping unless unavoidable.
- RLS smoke: anon can read only active public rows; anon cannot insert/update/delete.

## Review focus

- RLS policy correctness.
- Service-role isolation.
- No broad unfiltered `.select()` on exposed tables.
- Public page rendering/caching behavior.
- No regression to SEO/static fallback.

---

# Phase 2 — Forms + Server Actions

## Goal

Make contact, appointment, login, and register forms functional with server-side validation, accessible states, and safe mutations.

## Scope

1. Add Zod schemas.
2. Add Server Actions for public form mutations and auth forms.
3. Wire pending/error/success UI with `useActionState`/`useFormStatus` or client wrappers.
4. Persist contact submissions and appointment requests.
5. Add cache revalidation only where needed.

## Likely files

- New:
  - `src/lib/validation/contact.ts`
  - `src/lib/validation/appointment.ts`
  - `src/lib/validation/auth.ts`
  - `src/app/(public)/contact/actions.ts`
  - `src/app/(public)/book-appointment/actions.ts`
  - `src/app/(auth)/login/actions.ts`
  - `src/app/(auth)/register/actions.ts`
  - optional reusable submit components under `src/components/forms/*`
- Edit:
  - `src/app/(public)/contact/page.tsx`
  - `src/app/(public)/book-appointment/page.tsx`
  - `src/app/(auth)/login/page.tsx`
  - `src/app/(auth)/register/page.tsx`
  - `src/components/ui/cartoon-button.tsx` if submit/pending semantics need fix.

## Implementation notes

- Server validates all fields with Zod. HTML `required` remains UX only.
- Booking wizard must post selected doctor/date/time plus patient fields. Current `selectedDoctor`, `selectedDate`, `selectedTime` live in client state; use hidden inputs only for non-sensitive ids/values, and validate against DB on server.
- Do not trust hidden fields for price/admin/user ids.
- Contact action inserts into `contact_submissions` using anon/server client only if RLS policy allows insert, or server-side service role with strict validation and no browser exposure.
- Appointment action inserts appointment request with `pending`/`scheduled` status depending product decision.
- Login/register actions use Supabase server client and redirect safely using middleware `redirect` query param.
- Add accessible error summary/field errors and `aria-live` success/pending regions.

## Validation gate

- `bun lint`
- `bunx tsc --noEmit`
- Manual flows:
  - contact invalid -> field errors.
  - contact valid -> DB row/success state.
  - booking missing doctor/date/time -> blocked with error.
  - booking valid -> DB row/success state.
  - login invalid -> error.
  - login valid -> redirected to intended portal route.
  - register valid -> account flow per Supabase email confirmation settings.
- Confirm no secret key in client bundle/import chain.

## Review focus

- Auth/authz inside every Server Action.
- Zod schemas match DB constraints.
- Error messages accessible and non-leaky.
- Revalidation scope precise.
- No sensitive hidden fields trusted.

---

# Phase 3 — Auth, portal, admin real data

## Goal

Replace mock protected experiences with Supabase-authenticated user/admin flows, cookie session refresh, logout, and RLS-backed patient/admin data.

## Scope

1. Confirm Supabase SSR auth pattern and middleware/proxy behavior.
2. Fix admin lookup against `admin_users.user_id` if schema uses documented field.
3. Fetch real user/profile in protected layouts.
4. Wire logout.
5. Replace dashboard mocks with real reads where schema/data exists.
6. Create missing route shells or remove dead nav links.

## Likely files

- Edit:
  - `src/middleware.ts`
  - `src/lib/supabase/server.ts`
  - `src/app/(portal)/layout.tsx`
  - `src/app/(portal)/dashboard/page.tsx`
  - `src/app/(admin)/layout.tsx`
  - `src/app/(admin)/admin/page.tsx`
- New/edit missing route shells:
  - `src/app/(portal)/appointments/page.tsx`
  - `src/app/(portal)/medical-records/page.tsx`
  - `src/app/(portal)/billing/page.tsx`
  - `src/app/(portal)/messages/page.tsx`
  - `src/app/(portal)/profile/page.tsx`
  - `src/app/(admin)/admin/doctors/page.tsx`
  - `src/app/(admin)/admin/appointments/page.tsx`
  - `src/app/(admin)/admin/patients/page.tsx`
  - `src/app/(admin)/admin/blog/page.tsx`
  - `src/app/(admin)/admin/settings/page.tsx`
- New:
  - `src/app/(portal)/actions.ts` or `src/lib/actions/auth.ts` for logout.
  - `src/lib/data/patient.ts`
  - `src/lib/data/admin.ts`

## Implementation notes

- Supabase docs require middleware/proxy token refresh because Server Components cannot write cookies. Current `middleware.ts` already creates SSR client and sets cookies; review against latest `@supabase/ssr` recommended updateSession pattern.
- Never rely on route guard alone. RLS must enforce patient/admin row access with `auth.uid()`.
- Avoid caching user-specific responses that set cookies.
- Split protected layouts into server wrapper + client shell if needed:
  - server component fetches user/profile/admin role.
  - client component renders nav/sidebar and logout form.
- Admin middleware query runs every admin request; ensure indexed `admin_users.user_id` and proper policy.
- If full portal/admin features too large, create honest placeholder pages behind auth instead of dead links.

## Validation gate

- `bun lint`
- `bunx tsc --noEmit`
- Manual auth flows:
  - unauth `/dashboard` -> `/login?redirect=/dashboard`.
  - logged-in patient `/dashboard` -> real identity visible.
  - logout -> redirected/public, session cleared.
  - non-admin `/admin` -> `/dashboard` or denied route.
  - admin `/admin` -> real admin identity visible.
- RLS smoke:
  - patient cannot read another patient row/appointments.
  - anon cannot read protected tables.
  - non-admin cannot read admin-only rows.

## Review focus

- Session cookie handling.
- Admin authorization source of truth.
- RLS policies match app assumptions.
- Client/server boundary: no server-only imports in client files.
- Dead links resolved.

---

# Phase 4 — Test, QA, accessibility, performance

## Goal

Add sustainable validation so data/forms/auth changes can ship safely for healthcare context.

## Scope

1. Add scripts and baseline tooling.
2. Add unit/integration tests for validation/actions where stable.
3. Add Playwright E2E for critical user flows.
4. Add Supabase local/RLS test strategy.
5. Add accessibility/performance checks for critical pages.

## Likely files

- Edit:
  - `package.json`
  - `eslint.config.mjs` if needed.
  - `tsconfig.json` only if test config requires.
- New:
  - `vitest.config.ts`
  - `playwright.config.ts`
  - `.env.test.example`
  - `tests/unit/*.test.ts`
  - `tests/e2e/*.spec.ts`
  - optional `tests/supabase/*.sql` or `supabase/tests/*` depending chosen Supabase test runner.

## Implementation notes

- Add scripts:
  - `typecheck`: `tsc --noEmit`
  - `test`: Vitest
  - `test:e2e`: Playwright
  - optional `test:all`: lint + typecheck + unit + e2e.
- Next.js docs prefer E2E over unit tests for async Server Components. Unit-test pure schemas/helpers/actions where practical.
- Playwright smoke flows:
  - home renders hospital CTAs.
  - doctors page fallback/load works.
  - contact validation/success.
  - booking wizard validation/success.
  - protected route redirects.
  - admin denied for non-admin.
- Accessibility gates:
  - labels/errors for forms.
  - focus visible.
  - keyboard nav.
  - `aria-live` for async form state.
  - contrast vs strict blue/cloud dancer palette.
- Performance gates:
  - `next build`.
  - Lighthouse/Core Web Vitals on home/doctors/book/contact.

## Validation gate

- `bun lint`
- `bun run typecheck`
- `bun test`
- `bun run test:e2e` or documented local Supabase prerequisite if not runnable.
- `bun build`
- Manual keyboard pass on critical forms.

## Review focus

- Tests cover production risks, not snapshots only.
- Test env isolated; no `.env.local` assumptions under `NODE_ENV=test`.
- No real secrets in test fixtures.
- Accessibility meets WCAG 2.1 AA expectations.

---

# Phase 5 — Production hardening + cleanup

## Goal

Prepare deployment with migration discipline, secret hygiene, config cleanup, brand consistency, and ops checklist.

## Scope

1. Formalize Supabase migration flow.
2. Add environment documentation and CI guardrails.
3. Clean placeholders/dead config.
4. Review security headers/CSP feasibility.
5. Align brand/UI and docs.

## Likely files

- Edit:
  - `README.md`
  - `.env.example` if present, else create.
  - `next.config.ts`
  - `src/app/layout.tsx`
  - `src/config/site.ts`
  - `src/components/ui/button.tsx`
  - `src/components/ui/badge.tsx`
  - public pages using red/gold/green/yellow palette drift.
- New:
  - `docs/deployment.md`
  - `docs/security-checklist.md`
  - `.env.example`
  - CI config if repo uses one.

## Implementation notes

- Supabase official golden rule: once migrations are in use, never change remote DB schema directly; all schema changes through migrations.
- Use separate local/staging/prod Supabase projects for release path.
- Never commit `.env*` secrets. Only `NEXT_PUBLIC_` values may reach browser, and these freeze at build time.
- Replace `YOUR_API_KEY` in contact map with env-driven behavior or remove iframe until configured.
- Replace placeholder Google verification in metadata before production.
- Align UI with project palette: blue + cloud dancer/white. Current UI components still expose gold/emergency/success/warning variants; decide whether healthcare emergency red exception allowed. If not, remove/replace.
- Update image remote allowlist if Supabase Storage URLs differ.
- Document deployment checklist: RLS all exposed tables, SSL, backups/PITR if needed, custom SMTP for auth emails, rate limits, MFA, load test, Lighthouse.

## Validation gate

- `bun lint`
- `bun run typecheck`
- `bun build`
- Secret scan/manual grep for `SERVICE_ROLE`, API keys, placeholder tokens.
- Production dry-run against staging.
- Lighthouse target 90+ categories, LCP <2.5s, CLS <0.1.

## Review focus

- Env var exposure.
- DB migration-only workflow.
- Production docs accurate.
- Brand/accessibility consistency.
- No placeholder content in deploy path.

---

# Phase ordering and dependencies

1. Phase 1 first. Forms/auth need real DB contract, typed clients, RLS baseline.
2. Phase 2 second. Public forms and auth actions depend on schemas/clients.
3. Phase 3 third. Portal/admin require working auth actions and RLS-protected data.
4. Phase 4 after functional vertical slices exist, but add `typecheck` script early if small.
5. Phase 5 last, except env docs and migration discipline should begin in Phase 1.

Critical path:

```text
migrations + DB types + RLS
  -> public read layer
  -> Server Actions + validation
  -> auth/session/admin fixes
  -> protected data + route shells
  -> test harness + E2E
  -> prod hardening + docs
```

---

# Pi-subagents execution strategy

Parent should launch workers only after planning approval. Do not run all phases at once. Use waves with tight merge/review gates.

## Wave 0 — Plan lock + questions

Purpose: resolve assumptions that would cause schema rework.

Questions to answer before code:

1. Is Supabase project already provisioned, or should migrations define full schema from scratch?
2. Should public appointment booking create unauthenticated appointment requests, require login, or support both?
3. Should contact submissions use anon insert RLS or server-only service role action?
4. Does `admin_users` primary relation use `user_id` per docs or `id = auth.users.id` per current middleware?
5. Are missing portal/admin nav routes required now, or should nav hide unfinished links?
6. Is emergency red forbidden by strict two-color palette, or allowed for medical safety semantics?
7. Which email confirmation behavior should register use: immediate login, confirm email, or admin approval?

Exit gate: decisions recorded in plan/task prompt.

## Wave 1 — Phase 1 workers: data foundation

Run in parallel only if files do not conflict heavily.

- Worker 1A — DB schema/RLS/migrations.
  - Owns `supabase/migrations/*`, DB constraints, indexes, policies.
- Worker 1B — Supabase types/clients/data layer.
  - Owns `src/types/database.ts`, `src/lib/supabase/*`, `src/lib/data/*`.
- Worker 1C — Public read integration.
  - Owns doctors/services/specialists public reads and fallback cleanup.

Merge order:

1. 1A first.
2. 1B after schema type shape known.
3. 1C after data layer lands.

Review gate: RLS + typecheck + doctors/services render with fallback.

## Wave 2 — Phase 2 workers: forms/actions

Run after Wave 1 merged.

- Worker 2A — validation schemas + contact action/UI.
- Worker 2B — booking action + wizard posting selected doctor/date/time.
- Worker 2C — login/register actions + redirect handling.

Parallel safe with clear ownership. Shared validation utilities may conflict; assign schema files explicitly.

Merge order:

1. 2A or shared schemas first.
2. 2B.
3. 2C before Phase 3.

Review gate: all forms have server validation, pending/error/success UX, no client secret leaks.

## Wave 3 — Phase 3 workers: auth/protected areas

Run after auth actions work.

- Worker 3A — middleware/session/admin check/logout.
- Worker 3B — portal layout/dashboard/profile route with real user data.
- Worker 3C — admin layout/dashboard/route shells with real admin authorization.

Parallel caution: 3A touches auth assumptions for 3B/3C. Merge 3A first or keep 3B/3C on route UI only until 3A lands.

Review gate: patient/admin redirect matrix passes; admin lookup correct; RLS denies cross-user reads.

## Wave 4 — Phase 4 workers: QA

Run after Wave 2/3 stable enough.

- Worker 4A — scripts + Vitest config + schema/action unit tests.
- Worker 4B — Playwright config + E2E smoke flows.
- Worker 4C — accessibility/performance review fixes from test findings.

Review gate: lint/typecheck/unit/e2e/build pass or failures documented with environment prerequisites.

## Wave 5 — Phase 5 workers: hardening/docs

Run last, with small parallel cleanup.

- Worker 5A — deployment/env/security docs.
- Worker 5B — placeholder/config cleanup: map key, metadata verification, image hosts, README.
- Worker 5C — brand palette/accessibility cleanup.

Review gate: production checklist complete; no placeholder keys; build passes; Lighthouse targets checked or documented.

---

# Compact meta-prompt template for execution waves

Use this prompt shape for each worker:

```md
Goal: Implement [specific wave/task] for MINA Hospital Next.js/Supabase app.

Context/evidence:
- Read `final-plan.md` sections: [phase/wave names].
- Relevant local files: [exact files from phase].
- External constraints:
  - Supabase RLS required on exposed tables; service role never browser-side.
  - Server Actions must validate and authorize on server.
  - Supabase SSR auth uses cookie/session refresh middleware; do not rely on route guards without RLS.
  - Tests: prefer E2E for async Server Components; use Node >=20-compatible tooling.

Success criteria:
- [Concrete behavior]
- [Files changed]
- [RLS/auth/data invariants]
- [Fallback/accessibility requirement]

Hard constraints:
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` or import admin client into Client Components.
- Do not trust hidden fields for sensitive authorization/price/user data.
- Do not broaden RLS beyond task scope.
- Keep healthcare accessibility: labels, focus, keyboard, `aria-live` for async form status.
- Preserve public page availability when Supabase env/data unavailable unless task explicitly removes fallback.

Suggested approach:
- Inspect named files first.
- Implement minimal vertical slice.
- Reuse existing UI components and `@/` imports.
- Prefer typed data helpers over duplicated query logic.

Validation:
- Run `bun lint`.
- Run `bunx tsc --noEmit` or `bun run typecheck` if available.
- Run task-specific manual/automated checks from `final-plan.md`.
- If Supabase/local env unavailable, document exact skipped checks and next-best static validation.

Stop/escalation rules:
- Stop and ask parent if schema, auth policy, public booking behavior, or palette decision is ambiguous.
- Stop if implementing requires production secrets or remote DB mutation outside migrations.
- Stop after success criteria pass; do not expand into later phases.

Output:
- Summary of changes.
- Validation run and results.
- Remaining risks/questions.
```

---

# Global validation gates

Minimum before merge of each wave:

- `bun lint`
- `bunx tsc --noEmit` until `typecheck` script exists, then `bun run typecheck`
- `bun build` for waves affecting routing/layout/auth/data fetching
- Manual route smoke for touched pages
- RLS/auth smoke for any DB/auth change

Minimum before production readiness:

- `bun lint`
- `bun run typecheck`
- `bun test`
- `bun run test:e2e`
- `bun build`
- Lighthouse/Core Web Vitals on home, doctors, contact, booking, dashboard login flow
- Secret scan and placeholder scan
- Supabase RLS policy review
- Migration dry-run against staging

---

# Review strategy

## Code review lanes

1. Security/RLS review
   - policies least privilege.
   - no service-role import leakage.
   - authz inside actions.
   - session cookie/cache safety.

2. Data contract review
   - migrations match TypeScript types.
   - indexes support filters/policies.
   - fallbacks and null handling safe.

3. UX/accessibility review
   - WCAG 2.1 AA basics.
   - form labels/errors/pending states.
   - keyboard/focus support.
   - mobile-first layouts preserved.

4. Runtime/performance review
   - Server vs Client Component boundaries.
   - no avoidable client-side public SEO data fetches.
   - image domains/optimization.
   - build and Lighthouse.

5. Product/content review
   - real hospital contact/location data.
   - no fake users/placeholder keys.
   - route nav matches implemented pages.

## Review fanout by wave

- Wave 1: Security/RLS + Data contract.
- Wave 2: Security/actions + UX/accessibility.
- Wave 3: Security/auth + Runtime boundaries.
- Wave 4: QA owners review test reliability and env isolation.
- Wave 5: Production/security/docs + product content.

---

# Remaining questions and assumptions

## Questions

1. Source of truth for schema: docs-only, existing remote DB, or generated Supabase types?
2. Appointment booking auth model: public request vs logged-in appointment vs hybrid.
3. Admin user relation: `admin_users.user_id` or `admin_users.id` equals auth user id.
4. Contact submission write model: RLS anon insert vs server-only service role action.
5. Missing protected routes: implement placeholders now or hide links until real feature work.
6. Register flow: email confirmation, OTP, immediate login, or admin approval.
7. Brand palette: strict two-color only, or semantic emergency/error/success colors allowed for accessibility/safety?
8. Deployment target/CI provider unknown.
9. Supabase local CLI availability unknown.

## Assumptions until answered

- Use migrations as source of truth.
- Keep static public fallbacks while DB integration matures.
- Prefer server-side reads for SEO-critical public pages.
- Keep service role server-only; default to anon/server client + RLS where possible.
- Use `auth.uid()` in RLS for patient-owned data.
- Treat admin access as explicit row in `admin_users` tied to auth user.
- Add tests after first functional slices, not before schema is stable.
