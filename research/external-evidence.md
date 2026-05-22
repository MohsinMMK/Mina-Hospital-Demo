# Research: Official-doc evidence for 5-phase production roadmap

## Summary
Official Next.js and Supabase docs support roadmap order: ship safe read-only data first, then mutations via Server Actions, then cookie-based Supabase Auth/portal, then QA, then production infra hardening. Hard constraints cluster around RLS, cookie/session caching, Server Action authorization, environment variable exposure, and migration-only database change control.

## Findings

1. **Phase 1 — data layer / Supabase public reads** — Use Server Components for public reads where possible, Supabase publishable key for public API access, and RLS `SELECT` policies scoped to `anon`/`authenticated` roles for exposed `public` tables. Supabase states RLS must protect exposed schemas; once RLS is enabled, API access with publishable key returns no rows until policies exist. Add filters and indexes for policy columns; avoid broad unfiltered `.select()` patterns. Avoid `service_role`/secret keys in browser; they bypass RLS and must never be exposed. Views need care: Postgres views bypass RLS by default unless `security_invoker = true` on Postgres 15+. [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Supabase with Next.js](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs), [Next.js production data fetching](https://nextjs.org/docs/app/guides/production)

2. **Phase 2 — forms / Server Actions** — Use Next.js Server Actions for appointment/contact/auth-related form submissions. Actions receive `FormData`; basic client validation can use HTML attributes, but server-side validation should validate fields on server. Use `useActionState` for validation messages and `useFormStatus`/pending state for accessible loading/disabled UI. After mutations, use tag/path revalidation intentionally: `updateTag` for read-your-own-writes, `revalidateTag` for stale-while-revalidate, and `revalidatePath` only when tag precision is unavailable. Avoid trusting hidden fields for sensitive values because rendered HTML exposes them. Hard constraint: verify authentication and authorization inside each Server Action; Next.js says not to rely only on Proxy/layout/page checks. [Next.js forms](https://nextjs.org/docs/app/guides/forms), [Next.js `use server`](https://nextjs.org/docs/app/api-reference/directives/use-server), [Next.js revalidating](https://nextjs.org/docs/app/getting-started/revalidating), [Next.js production security](https://nextjs.org/docs/app/guides/production)

3. **Phase 3 — auth / portal** — Use Supabase SSR helpers with cookie storage: browser client for Client Components and server client for Server Components, Server Actions, and Route Handlers. Supabase docs require a Proxy to refresh expired Auth tokens because Server Components cannot write cookies; Proxy refreshes token, passes it to Server Components, and writes refreshed cookies to browser. Use PKCE/cookie-based SSR flow for App Router. Protect portal data with RLS policies tied to `auth.uid()`, not only route guards. Avoid caching user-specific responses with `Set-Cookie`; Supabase warns ISR/CDN caching can cause another user to receive a refreshed session cookie. [Supabase SSR client](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [Supabase server-side auth](https://supabase.com/docs/guides/auth/server-side), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)

4. **Phase 4 — tests / QA** — Use layered tests: unit/component/integration where stable, E2E for real user flows. Next.js docs specifically recommend E2E over unit tests for async Server Components because tooling support remains incomplete. Use Playwright for E2E across Chromium/WebKit/Firefox with CI reports; use Vitest for TS unit/integration suites. For Supabase, test RLS through application-level tests with unique test users and run database tests against local Supabase in CI. Use `.env.test` for deterministic test defaults; `.env.local` is intentionally ignored under `NODE_ENV=test`. Hard constraints: Playwright supports Node latest 20.x/22.x/24.x; Vitest requires Node >=20. [Next.js testing](https://nextjs.org/docs/app/guides/testing), [Playwright intro](https://playwright.dev/docs/intro), [Vitest guide](https://vitest.dev/guide/), [Supabase testing overview](https://supabase.com/docs/guides/local-development/testing/overview), [Next.js env vars](https://nextjs.org/docs/app/guides/environment-variables)

5. **Phase 5 — infra cleanup / production hardening** — Use Supabase CLI migrations as source of truth, with local development, staging, then production deployment. Supabase migration docs call out golden rule: never change remote database directly once migrations are in use; all schema changes go through migration files. For production, Supabase recommends CI/CD for migrations, separate staging/production projects, encrypted CI secrets, RLS on all tables, SSL enforcement, network restrictions, MFA for org/account, custom SMTP for auth emails, load testing, backups/PITR where needed, and support notice for high-load launches. Next.js production docs recommend `next build` locally, `next start` in production-like env, Lighthouse/Core Web Vitals checks, bundle analysis, image/font/script optimization, CSP consideration, and strict env handling. Hard constraints: never commit `.env*`; only `NEXT_PUBLIC_` goes browser-side and is frozen at build time. [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations), [Supabase managing environments](https://supabase.com/docs/guides/deployment/managing-environments), [Supabase production checklist](https://supabase.com/docs/guides/deployment/going-into-prod), [Next.js production](https://nextjs.org/docs/app/guides/production), [Next.js env vars](https://nextjs.org/docs/app/guides/environment-variables)

## Phase use / avoid / constraints

| Phase | Use | Avoid | Hard constraints |
|---|---|---|---|
| 1. Data/public reads | Server Components, publishable key, RLS `SELECT` policies, indexes/filters, precise caching | Service keys in browser, unfiltered reads, RLS-bypassing views | RLS required on exposed tables; no API data until policies; `service_role` bypasses RLS |
| 2. Forms/actions | Server Actions, server validation, `useActionState`, `useFormStatus`, tag/path revalidation | Client-only validation, sensitive hidden inputs, overbroad revalidation | Auth/authz inside every action; `use server` boundaries respected |
| 3. Auth/portal | `@supabase/ssr`, cookie sessions, Proxy token refresh, PKCE, RLS per patient/admin | LocalStorage SSR flow, cached `Set-Cookie` pages, route guards without RLS | Server Components cannot write cookies; cached auth responses can leak sessions |
| 4. Tests/QA | Playwright E2E, Vitest unit/integration, Supabase local/RLS tests, `.env.test`, `next build`/Lighthouse | Over-unit-testing async Server Components, nondeterministic `.env.local` tests | Node >=20 for Vitest; Playwright Node 20/22/24; prefer E2E for async Server Components |
| 5. Infra cleanup | Supabase migrations, local->staging->prod, CI secrets, production checklist, CSP/env review | Dashboard schema edits in prod, manual prod DB drift, committed secrets | Remote DB changes through migrations only; `NEXT_PUBLIC_` values frozen at build |

## Sources

- Kept: Supabase Row Level Security (https://supabase.com/docs/guides/database/postgres/row-level-security) — RLS rules, roles, policy performance, service key/view constraints.
- Kept: Supabase SSR client for Next.js (https://supabase.com/docs/guides/auth/server-side/creating-a-client) — cookie clients, Proxy token refresh, Server Component cookie limitation, cache warning.
- Kept: Supabase Server-Side Rendering (https://supabase.com/docs/guides/auth/server-side) — SSR auth compatibility and PKCE/cookie model.
- Kept: Supabase with Next.js (https://supabase.com/docs/guides/getting-started/quickstarts/nextjs) — official Next.js integration baseline and env key naming.
- Kept: Next.js Forms (https://nextjs.org/docs/app/guides/forms) — Server Action forms, validation, pending/error UX.
- Kept: Next.js `use server` (https://nextjs.org/docs/app/api-reference/directives/use-server) — Server Function boundaries.
- Kept: Next.js Revalidating (https://nextjs.org/docs/app/getting-started/revalidating) — cache invalidation after mutations.
- Kept: Next.js Testing (https://nextjs.org/docs/app/guides/testing) — test taxonomy and async Server Component guidance.
- Kept: Playwright Intro (https://playwright.dev/docs/intro) — official E2E capabilities, CI/browser support, Node support.
- Kept: Vitest Guide (https://vitest.dev/guide/) — official unit/integration runner setup and Node requirement.
- Kept: Supabase Testing Overview (https://supabase.com/docs/guides/local-development/testing/overview) — RLS/application-level database testing and CI flow.
- Kept: Supabase Database Migrations (https://supabase.com/docs/guides/deployment/database-migrations) — migration workflow and remote DB golden rule.
- Kept: Supabase Managing Environments (https://supabase.com/docs/guides/deployment/managing-environments) — local/staging/prod and CI/CD migration model.
- Kept: Supabase Production Checklist (https://supabase.com/docs/guides/deployment/going-into-prod) — security/performance/availability checklist and auth rate limits.
- Kept: Next.js Production (https://nextjs.org/docs/app/guides/production) — production performance/security checklist.
- Kept: Next.js Environment Variables (https://nextjs.org/docs/app/guides/environment-variables) — secret handling, `NEXT_PUBLIC_`, test env behavior.
- Dropped: Supabase blog posts — official but commentary, not canonical docs.
- Dropped: Community RLS benchmarks/repo links — useful but not official docs.
- Dropped: SEO/tutorial articles — excluded by official-docs-only requirement.

## Gaps
Official docs answer roadmap evidence. Repo-specific schema, current RLS policies, current auth middleware/proxy state, and current test coverage were not audited here. Next step: inspect repo only if supervisor requests implementation plan; no code edits proposed.

## Supervisor coordination
No blocker. No decision needed.
