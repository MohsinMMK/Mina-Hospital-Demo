# Deployment Guide — MINA Hospitals

## Prerequisites

- Supabase project (free tier or Pro)
- Vercel account (or any Next.js-compatible host)
- Domain: `mina-hospitals.com`

---

## 1. Supabase Setup

### 1.1 Create Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Create a new project (or use existing)
3. Note the **Project URL** and **anon key** from Settings → API

### 1.2 Run Migrations

```bash
# Link your local project to Supabase
npx supabase login
npx supabase link --project-ref <project-ref>

# Push migrations
npx supabase db push
```

Migrations are in `supabase/migrations/`. Never modify the remote DB directly — always add new migration files.

### 1.3 Enable RLS

All tables must have Row-Level Security enabled. Verify in Supabase Dashboard → Authentication → Policies.

### 1.4 Generate Database Types (Optional)

```bash
npx supabase gen types typescript --linked > src/types/database.ts
```

### 1.5 Service Role Key

For admin operations (appointment booking, patient management), the `SUPABASE_SERVICE_ROLE_KEY` is required **server-side only**. This key bypasses RLS — never expose it to the browser.

Found in: Supabase Dashboard → Settings → API → `service_role` (secret)

### 1.6 Auth Email Configuration

In Supabase Dashboard → Authentication → Email:
- Set **Site URL** to your production domain
- Configure **SMTP** for transactional emails (or use Supabase's built-in service for development)
- Set up email templates for confirmation, invite, magic link

### 1.7 Database Backups

- **Pro tier:** Point-in-Time Recovery (PITR) recommended
- **Free tier:** Manual backups via Supabase Dashboard → Database → Backups

---

## 2. Vercel Deployment

### 2.1 Connect Repository

1. Go to [vercel.com](https://vercel.com)
2. Import the GitHub repository
3. Vercel auto-detects Next.js

### 2.2 Environment Variables

In Vercel Dashboard → Project → Settings → Environment Variables, add:

| Key | Value | Environments |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://mina-hospitals.com` | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` (anon key) | Production, Preview |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` (service role) | Production only |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | (optional) | Production |
| `RESEND_API_KEY` | (optional) | Production |

**Important:** Mark `SUPABASE_SERVICE_ROLE_KEY` as "Production only" — never expose in preview deployments.

### 2.3 Build Settings

Vercel auto-detects the framework. Default settings work:

- **Framework:** Next.js
- **Build Command:** `bun run build` (or `next build` if not using Bun)
- **Output Directory:** `.next`
- **Install Command:** `bun install`

### 2.4 Domain

1. Vercel Dashboard → Domains → Add `mina-hospitals.com`
2. Configure DNS (A record → `76.76.21.21` or CNAME → `cname.vercel-dns.com`)
3. Enable auto-SSL

---

## 3. Other Hosting Options

The app can be deployed on any Node.js-compatible platform:

```bash
bun install
bun build
bun start   # Starts on port 3366
```

Ensure all environment variables from `.env.example` are set before starting.

---

## 4. Post-Deployment Checklist

- [ ] All environment variables set and verified
- [ ] SSL/HTTPS active and enforced
- [ ] Database migrations applied to production
- [ ] RLS enabled on all tables
- [ ] Supabase auth email templates configured
- [ ] Custom domain working with SSL
- [ ] `NEXT_PUBLIC_SITE_URL` matches production domain
- [ ] No `your_*` placeholder values in any production env var
- [ ] `robots.txt` and sitemap accessible
- [ ] Google Maps key configured (if using maps)
- [ ] Resend API key configured (if using transactional emails)
- [ ] Favicon and OG image accessible at production URL

### Security Verification

```bash
# Verify service role key is not in client bundle
curl -s https://mina-hospitals.com/_next/static/chunks/*.js | grep -o "eyJ[A-Za-z0-9_-]*" | head -20
# Should NOT return any Supabase JWTs (check output against your keys)

# Verify HTTPS redirect
curl -I http://mina-hospitals.com
# Should return 301 to https://

# Verify security headers
curl -I https://mina-hospitals.com
# Check for X-Frame-Options, X-Content-Type-Options, Referrer-Policy
```

---

## 5. CI/CD (Optional)

### GitHub Actions Example

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun lint
      - run: bun typecheck
      - run: bun test
      - run: bun build
```

Vercel auto-deploys on push to main. Add the CI check as a PR gate.

---

## 6. Monitoring

- **Vercel Analytics:** Traffic, Core Web Vitals
- **Supabase Dashboard:** Database metrics, auth logs, storage usage
- **Sentry (optional):** Error tracking

---

## 7. Rollback

### Database

Supabase Pro: Use PITR to restore to a point before the bad migration.

### App

Vercel: Go to Deployments → select previous deployment → "Promote to Production"

---

## 8. Emergency Contacts

| Service | URL |
|---|---|
| Supabase Status | [status.supabase.com](https://status.supabase.com) |
| Vercel Status | [vercel-status.com](https://www.vercel-status.com) |
| Hospital IT | info@mina-hospitals.com |
