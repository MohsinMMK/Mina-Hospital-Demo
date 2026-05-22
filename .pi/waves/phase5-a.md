# Phase 5A — Production Hardening / Docs / Env / Security

**Date:** 2026-05-22  
**Status:** Complete

---

## Summary

Phase 5A focused on production readiness: deployment documentation, environment variable management, secret hygiene, and migration from the deprecated `middleware.ts` to `proxy.ts` convention in Next.js 16.

---

## Changes

### 1. Environment Documentation (`.env.example`)

Created `.env.example` with all required and optional environment variables:
- `NEXT_PUBLIC_SITE_URL` — public site URL
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project credentials
- `SUPABASE_SERVICE_ROLE_KEY` — server-only admin key (marked with security warnings)
- `NEXT_PUBLIC_GOOGLE_MAPS_KEY` (optional)
- `RESEND_API_KEY` (optional)

### 2. README.md Rewrite

Replaced the CRA boilerplate README with comprehensive project documentation:
- Quick start guide
- Environment variables table
- Available scripts reference
- Project structure diagram
- Authentication architecture explanation (proxy pattern)
- Testing instructions
- Deployment checklist
- Accessibility compliance note

### 3. Deployment Documentation (`docs/DEPLOYMENT.md`)

Created full deployment guide covering:
- Supabase setup (project creation, migrations, RLS, auth email, service role key, backups)
- Vercel deployment (environment variables, build settings, domain, SSL)
- Alternative hosting options (Docker, Node.js)
- Post-deployment checklist
- Security verification commands (secret scan, HTTPS redirect check)
- Optional CI/CD GitHub Actions example
- Rollback procedures
- Monitoring recommendations

### 4. Middleware → Proxy Migration (Next.js 16 Deprecation)

Next.js 16 deprecates the `middleware.ts` file convention in favor of `proxy.ts`. Migration performed:

**Before:**
- `src/middleware.ts` — exported `middleware()` function
- Called `supabase.auth.getUser()` directly from Edge Runtime (deprecated pattern)
- Queried `admin_users` table from middleware

**After:**
- `src/proxy.ts` — exports `proxy()` function
- Uses `supabase.auth.getSession()` for lightweight session refresh (no external call)
- Calls internal API route `/api/auth/session` for auth validation (proxy pattern)
- Admin role check moved to API route, keeping Supabase SDK out of Edge Runtime

**Auth semantics preserved:**
- Portal routes (`/dashboard`, `/appointments`, etc.) — redirect unauthenticated users to `/login`
- Admin routes (`/admin/*`) — redirect non-admin users to `/dashboard`
- Auth routes (`/login`, `/register`) — redirect authenticated users away
- Session cookie refresh still happens in the proxy function

### 5. Auth Validation API Route (`src/app/api/auth/session/route.ts`)

Created internal proxy endpoint that:
- Validates session against Supabase using `getUser()` (in Node.js runtime, not Edge)
- Checks admin role via `admin_users` table
- Returns `{ hasSession: boolean, isAdmin: boolean }`
- Called by `src/proxy.ts` via internal `fetch`

### 6. Documentation References Updated

- `CLAUDE.md`: `middleware.ts` → `proxy.ts`
- `README.md`: project structure updated

---

## Validation

| Check | Result |
|---|---|
| `bun lint` | 0 errors, 0 warnings |
| `bun typecheck` | Clean (no emit errors) |
| `bun run build` | Successful, **no deprecation warnings** |
| Secret scan | No leaked keys in source files |
| `.gitignore` | `.env*` already excluded |

Build route table confirms proxy is active:
```
ƒ Proxy (Middleware)
```

---

## Files Changed

| File | Action | Description |
|---|---|---|
| `.env.example` | **Created** | All env vars documented |
| `docs/DEPLOYMENT.md` | **Created** | Full deployment guide |
| `src/app/api/auth/session/route.ts` | **Created** | Auth validation proxy endpoint |
| `src/proxy.ts` | **Created** | Migrated from middleware.ts |
| `src/middleware.ts` | **Deleted** | Replaced by proxy.ts |
| `README.md` | **Updated** | Full project documentation |
| `CLAUDE.md` | **Updated** | middleware.ts → proxy.ts |
| `progress.md` | **Updated** | Phase 5A status |

---

## Remaining Deployment Questions

1. **Supabase project provisioning** — Is the production Supabase project already provisioned, or does it need to be created?
2. **Custom SMTP** — Should Supabase's built-in email service be used for auth emails, or should Resend/custom SMTP be configured?
3. **Google Maps key** — Is a Google Maps API key available for the contact page map embed?
4. **CI/CD** — What CI provider will be used? GitHub Actions, Vercel auto-deploy, other?
5. **Domain** — Is `mina-hospitals.com` the confirmed production domain, or are there subdomains for staging?
6. **Staging environment** — Should a staging Supabase project + Vercel preview deployment be set up?

---

## Recommended Next Step

Phase 5B — Placeholder/config cleanup: remove Google verification placeholder in metadata, clean up any remaining mock data references, align brand colors if any drift remains, and remove the Google Maps iframe placeholder if no API key is available.
