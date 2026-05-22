# MINA Super & Multi Speciality Hospitals

A modern, full-featured hospital website with patient portal, appointment booking, doctor directory, and admin panel.

**Production URL:** [https://mina-hospitals.com](https://mina-hospitals.com)  
**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS + Supabase  
**Package Manager:** Bun

---

## Quick Start

```bash
# Install dependencies
bun install

# Copy environment variables
cp .env.example .env.local
# → Edit .env.local with your Supabase project credentials

# Run database migrations
npx supabase db push   # or use supabase CLI with linked project

# Start dev server
bun dev
# → Opens at http://localhost:3366
```

> Without Supabase credentials, the site runs with static fallback data — ideal for UI development.

---

## Environment Variables

Copy `.env.example` → `.env.local` and fill in:

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | Public URL of the deployed site |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes* | Server-side only — for admin operations |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | No | Google Maps embed on contact page |
| `RESEND_API_KEY` | No | Transactional email service |

\* Required for appointment booking and admin operations.

---

## Available Scripts

| Command | Description |
|---|---|
| `bun dev` | Start dev server (port 3366) |
| `bun build` | Production build |
| `bun start` | Start production server |
| `bun lint` | Run ESLint |
| `bun typecheck` | TypeScript type checking |
| `bun test` | Run unit tests (Vitest) |
| `bun run test:e2e` | Run E2E tests (Playwright) |

---

## Project Structure

```
src/
├── app/
│   ├── (public)/          # Public pages (home, doctors, services, contact, etc.)
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (portal)/          # Patient portal (protected)
│   ├── (admin)/           # Admin panel (protected)
│   └── api/               # API routes (auth proxy, etc.)
├── components/
│   ├── ui/                # shadcn/ui primitives
│   ├── layout/            # Header, Footer
│   ├── sections/          # Homepage sections
│   └── shared/            # Reusable components (DoctorCard, etc.)
├── lib/
│   ├── supabase/          # Supabase clients (browser, server, admin)
│   ├── data/              # Data access layer
│   ├── actions/           # Server actions
│   ├── validation/        # Zod schemas
│   └── auth/              # Auth helpers
├── config/                # Site configuration
├── hooks/                 # Custom React hooks
├── types/                 # TypeScript types (including DB types)
└── proxy.ts               # Auth proxy (session refresh + route protection)
```

---

## Authentication Architecture

Auth follows the **proxy pattern** recommended by `@supabase/ssr`:

1. **Middleware** refreshes the session cookie (lightweight, no external calls) and checks route access by calling an internal API endpoint.
2. **API route** (`/api/auth/session`) validates the session against Supabase and checks admin role — keeping Supabase SDK calls out of the Edge Runtime.
3. **Server layouts** enforce full authorization (patient profile check, admin role check) at the page level.

Protected routes:
- `/dashboard`, `/appointments`, `/medical-records`, `/billing`, `/messages`, `/profile` → Authenticated patients
- `/admin/*` → Admin users only

---

## Database

Powered by Supabase (PostgreSQL). Row-Level Security (RLS) enforced on all tables.

**Migrations:** Located in `supabase/migrations/`. Apply with:

```bash
npx supabase db push
```

Never modify the remote DB schema directly — always use migrations.

---

## Testing

```bash
bun test              # Unit + integration tests (Vitest)
bun run test:e2e      # E2E tests (Playwright)
```

Playwright tests require a running dev server and Supabase configured.

---

## Deployment

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for full deployment guide.

Quick checklist:
- [ ] Set all environment variables in deployment platform
- [ ] Run database migrations against production Supabase project
- [ ] Enable RLS on all tables
- [ ] Configure custom SMTP for auth emails (Supabase dashboard → Authentication → Email)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to production domain
- [ ] Verify SSL/HTTPS is enforced

---

## Accessibility

WCAG 2.1 AA compliant:
- Skip-to-content link
- Keyboard navigation
- Proper heading hierarchy
- ARIA labels on interactive elements
- Color contrast ≥ 4.5:1
- Focus indicators visible

---

## License

Proprietary — MINA Hospitals. All rights reserved.
