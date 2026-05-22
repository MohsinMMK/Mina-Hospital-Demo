# Code Context

## Files Retrieved
1. `package.json` (lines 1-70) - scripts, deps, no test script.
2. `tsconfig.json` (lines 1-29) - strict TS, alias config.
3. `next.config.ts` (lines 1-21) - image remote allowlist.
4. `eslint.config.mjs` (lines 1-17) - only Next ESLint setup.
5. `src/lib/supabase/client.ts` (lines 1-8) - browser Supabase client.
6. `src/lib/supabase/server.ts` (lines 1-29) - server Supabase client + cookie bridge.
7. `src/lib/supabase/admin.ts` (lines 1-15) - service-role client.
8. `src/middleware.ts` (lines 1-127) - auth route protection, admin check, matcher.
9. `src/app/(auth)/login/page.tsx` (lines 1-140) - static login form, no handler.
10. `src/app/(auth)/register/page.tsx` (lines 1-180) - static register form, no handler.
11. `src/app/(public)/contact/page.tsx` (lines 1-260) - static contact form + map iframe.
12. `src/app/(public)/book-appointment/page.tsx` (lines 1-220, 400-879) - client booking wizard, static doctors, static form.
13. `src/app/(public)/doctors/page.tsx` (lines 1-160, 530-749) - directory type, fallback doctors, client Supabase fetch.
14. `src/components/shared/doctor-card.tsx` (lines 1-147) - shared doctor contract + appointment CTA.
15. `src/components/shared/filter-bar.tsx` (lines 1-192) - reusable client filter contract.
16. `src/app/(portal)/layout.tsx` (lines 1-170) - portal shell/nav, hard-coded user/logout.
17. `src/app/(portal)/dashboard/page.tsx` (lines 1-240) - portal dashboard mock data.
18. `src/app/(admin)/layout.tsx` (lines 1-174) - admin shell/nav, hard-coded admin/logout.
19. `src/app/(admin)/admin/page.tsx` (lines 1-258) - admin dashboard mock data.
20. `src/config/site.ts` (lines 1-71) - contact/location/site constants.
21. `src/lib/specialties.ts` (lines 1-220, 410-416) - specialty model + static catalog helpers.
22. `src/app/layout.tsx` (lines 1-131) - global metadata, JSON-LD, header/footer.
23. `src/app/(public)/services/page.tsx` (lines 1-260) - static services catalog + filters.
24. `src/app/(public)/services/[slug]/page.tsx` (lines 1-160, 430-640) - static specialty pages + static doctors.
25. `src/components/sections/specialists.tsx` (lines 1-156) - homepage static doctor sample.
26. `src/components/sections/hero.tsx` (lines 1-171) - main appointment CTAs.
27. `src/components/sections/cta-appointment.tsx` (lines 1-112) - appointment/phone/WhatsApp CTAs.
28. `src/components/ui/button.tsx` (lines 1-58) - button variants include gold/emergency.
29. `src/components/ui/badge.tsx` (lines 1-45) - badge variants include success/warning/gold.
30. `src/components/ui/cartoon-button.tsx` (lines 1-88) - animated submit/link button.

## Key Code

### Phase 1: Data layer

Current Supabase surface minimal:

```ts
// src/lib/supabase/client.ts:3-8
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

```ts
// src/lib/supabase/server.ts:4-28
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { ... } })
}
```

```ts
// src/lib/supabase/admin.ts:4-14
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
```

Only live DB query found:

```ts
// src/app/(public)/doctors/page.tsx:580-621
const supabase = createClient()
const { data, error } = await supabase
  .from("doctors")
  .select("id, name, slug, qualification, experience_years, image_url, rating, is_active, departments(name)")
  .eq("is_active", true)
  .order("name", { ascending: true })
```

Patterns:
- `src/app/(public)/doctors/page.tsx` uses client-side Supabase only. Fallback static doctors remain source when env missing/error/empty.
- `src/lib/specialties.ts` has static `Specialty` interface/catalog and helpers at lines 20-32, 410-416.
- Static doctor lists duplicated in `book-appointment/page.tsx`, `doctors/page.tsx`, `services/[slug]/page.tsx`, `components/sections/specialists.tsx`.
- No generated DB types, no `src/types`, no query repository layer, no migrations/schema files.

Integration points likely:
- Add database types under `src/types/database.ts` or `src/lib/supabase/types.ts`.
- Type Supabase clients generically in `client.ts`, `server.ts`, `admin.ts`.
- Replace duplicated static doctor catalogs with shared data access for doctors/departments/locations.
- Move client fetch in `doctors/page.tsx` to Server Component or route/action if SEO/perf needed.

Risks:
- Non-null env assertions crash if clients used when env absent outside guarded doctors page.
- `admin.ts` service role must never import into client components.
- Doctors page maps `departments` loosely with `Record<string, unknown>` because no types.
- Image hosts only those in `next.config.ts`; new storage/CDN hosts need allowlist.

### Phase 2: Forms/server actions

Forms exist but no submission handling. No `actions.ts`, no server action files, no `useForm` usage, no Zod schemas used in app code despite deps.

Static forms:
- `src/app/(auth)/login/page.tsx:48-86` email/password form, no `action`, no `onSubmit`.
- `src/app/(auth)/register/page.tsx:94-169` registration form, no auth call.
- `src/app/(public)/contact/page.tsx:161-197` contact form, no action.
- `src/app/(public)/book-appointment/page.tsx:790-828` booking detail form, `CartoonButton type="submit"`, no action.

Booking wizard state:

```ts
// src/app/(public)/book-appointment/page.tsx:414-422
const [step, setStep] = useState(initialDoctor ? 2 : 1)
const [selectedDoctor, setSelectedDoctor] = useState<typeof doctors[0] | null>(initialDoctor)
const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
const [selectedTime, setSelectedTime] = useState("")
```

Integration points likely:
- Create colocated server actions: `src/app/(auth)/login/actions.ts`, `register/actions.ts`, `contact/actions.ts`, `book-appointment/actions.ts` or central `src/lib/actions/*`.
- Add Zod schemas for `contact_submissions`, `appointments`, login/register.
- Convert booking form to controlled fields or React Hook Form so selected doctor/date/time + patient details post together.
- Use `redirect` query param from middleware login redirect.

Risks:
- Current forms rely only on HTML `required`; no validation, errors, pending state, CSRF/context handling.
- Auth pages are Server Components; direct client Supabase auth needs client wrapper or server actions.
- Contact map hard-codes `YOUR_API_KEY` in `src/app/(public)/contact/page.tsx:225`; should use env or hide embed.

### Phase 3: Auth/portal

Middleware owns route protection:

```ts
// src/middleware.ts:64-78
const portalRoutes = ["/dashboard", "/appointments", "/medical-records", "/billing", "/messages", "/profile"]
const adminRoutes = ["/admin"]
const authRoutes = ["/login", "/register", "/forgot-password", "/verify"]
```

```ts
// src/middleware.ts:97-105
const { data: adminUser } = await supabase
  .from("admin_users")
  .select("id, role")
  .eq("id", user.id)
  .single()
```

Portal/admin shells are client layouts with hard-coded identity:
- `src/app/(portal)/layout.tsx:23-30` nav includes routes not implemented in local tree except `/dashboard`.
- `src/app/(portal)/layout.tsx:74-91` shows `John Doe`, `john@example.com`, logout button no handler.
- `src/app/(admin)/layout.tsx:24-31` nav includes admin subroutes not implemented except `/admin`.
- `src/app/(admin)/layout.tsx:76-93` shows `Admin User`, logout no handler.
- Dashboards use mock arrays at `src/app/(portal)/dashboard/page.tsx:25-69` and `src/app/(admin)/admin/page.tsx:21-101`.

Route tree found:
- Portal: only `src/app/(portal)/dashboard/page.tsx` exists. Missing `/appointments`, `/medical-records`, `/billing`, `/messages`, `/profile`.
- Admin: only `src/app/(admin)/admin/page.tsx` exists. Missing `/admin/doctors`, `/admin/appointments`, `/admin/patients`, `/admin/blog`, `/admin/settings`.

Integration points likely:
- Implement login/register server actions using `src/lib/supabase/server.ts`.
- Fetch authenticated user/profile in protected layouts or split client sidebar from server wrapper.
- Wire logout action in portal/admin layouts.
- Create missing route pages or remove nav links until implemented.
- Recheck admin lookup: schema note says `admin_users(id, user_id, role, permissions)`; code checks `.eq("id", user.id)`, maybe should be `user_id`.

Risks:
- Middleware skips all auth when Supabase env missing (`src/middleware.ts:25-27`), good for dev, unsafe if env misconfigured in deployed env.
- `admin_users` query in middleware runs every admin request; may need index/RLS/service policy.
- Layouts are client-only; cannot directly run server auth fetch in current form.

### Phase 4: Tests/QA

State:
- No `*.test.*` or `*.spec.*` files found.
- `package.json:6-9` scripts only `dev`, `build`, `start`, `lint`; no `test`, no `typecheck`.
- `eslint.config.mjs:1-17` uses Next core-web-vitals/typescript only.
- `tsconfig.json:7` has `strict: true` but `allowJs: true`, `skipLibCheck: true`.

QA integration points likely:
- Add `typecheck` script (`tsc --noEmit`) separate from build.
- Add unit tests for schemas/actions once forms exist.
- Add Playwright smoke flows: home -> book appointment, login redirect from `/dashboard`, admin redirect, doctors fallback/load.
- Add accessibility checks for healthcare WCAG: form labels/errors, keyboard support, focus states.

Risks:
- Running only `bun lint` may not catch server action/data contract regressions.
- Client forms lack error regions/status announcements.
- Static mock data may hide integration failures.

### Phase 5: Infra cleanup

Important infra/config:
- `package.json:11-55` deps include Supabase, React Query, RHF, Zod; React Query/RHF/Zod not used in current forms/data paths.
- `package.json:57-68` overrides/ignoreScripts/trustedDependencies exist; Bun package manager implied by lockfile and scripts docs.
- `next.config.ts:4-19` image remote patterns limited to Unsplash, Supabase, whitecoats, Google user content.
- `src/app/layout.tsx:21-66` metadata includes placeholder Google verification.
- `src/app/layout.tsx:99-131` hospital JSON-LD uses `siteConfig`.
- `src/config/site.ts:1-71` centralizes contact/location/stats.

Cleanup candidates:
- Consolidate brand colors. Code still uses `#2853aa`, `#f4b942`, red/green/yellow variants across UI despite project note about strict blue/cloud dancer palette.
- Replace `YOUR_API_KEY` map embed with `NEXT_PUBLIC_GOOGLE_MAPS_KEY` or remove iframe fallback.
- Replace placeholder avatars and fake admin/patient names with authenticated data.
- Remove or implement dead nav links.
- Deduplicate static services/doctors between homepage/services/doctors/booking/specialty pages.
- Update README; current README appears default Next starter.

## Architecture

App is Next.js App Router with route groups:
- Public marketing pages under `src/app/(public)` plus `src/app/page.tsx` homepage.
- Auth pages under `src/app/(auth)` with isolated layout (no header/footer).
- Portal pages under `src/app/(portal)` protected by middleware path list.
- Admin pages under `src/app/(admin)` protected by middleware admin path list.

Data flow today:
1. Most UI consumes hard-coded arrays in components/pages.
2. Doctors directory initializes with hard-coded fallback, then client effect tries Supabase `doctors` query if public env exists.
3. Booking page does not share doctors directory data; it has its own static doctors list and URL params choose initial doctor/specialty.
4. Services specialty pages use `src/lib/specialties.ts` + another local static doctor list to filter doctors.
5. Middleware uses Supabase auth session cookies for route protection, independent from page data.

Dependencies:
- UI primitives under `src/components/ui` used across pages.
- `DoctorCard` and `FilterBar` are main reusable domain components.
- `siteConfig` feeds metadata, contact links, location pages, hero/CTA.
- `next/image` remote host policy affects all external doctor images.

## Start Here

Start with `src/middleware.ts`. It defines auth boundaries, redirects, and admin check. Then open `src/lib/supabase/server.ts` for server-side action/client pattern, and `src/app/(public)/book-appointment/page.tsx` for highest-value form integration.
