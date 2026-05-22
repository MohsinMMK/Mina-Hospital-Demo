# Phase 5B — Placeholder/Config Cleanup

## Status: COMPLETE

## Summary

Removed dead links and non-functional decorative UI from MINA Hospital app. Audited all navigation, footer, and auth page links against existing routes. Removed broken links and placeholder OAuth button. No functional regressions.

## Dead Links Removed

| Location | Dead Link | Action |
|----------|-----------|--------|
| `header.tsx` nav | `/blog` | Removed "Blog" nav item |
| `footer.tsx` quickLinks | `/careers` | Removed "Careers" |
| `footer.tsx` patientResources | `/blog` | Removed "Health Blog" |
| `footer.tsx` patientResources | `/faq` | Removed "FAQs" |
| `footer.tsx` patientResources | `/medical-tourism` | Removed "Medical Tourism" |
| `footer.tsx` legal links | `/privacy-policy` | Removed section |
| `footer.tsx` legal links | `/terms-of-service` | Removed section |
| `footer.tsx` legal links | `/disclaimer` | Removed section |
| `footer.tsx` legal links | `/sitemap` | Removed section |
| `login-form.tsx` | `/forgot-password` | Removed "Forgot password?" link |
| `login/page.tsx` | `/terms-of-service`, `/privacy-policy` | Removed consent paragraph |
| `register/page.tsx` | `/terms-of-service`, `/privacy-policy` | Removed consent paragraph |

## Decorative Auth Provider Removed

| Location | Element | Action |
|----------|---------|--------|
| `login-form.tsx` | Google OAuth button + OR separator | Removed (non-functional, no onClick) |
| `register-form.tsx` | Google OAuth button + OR separator | Removed (non-functional, no onClick) |

## Changed Files

| File | Changes |
|------|---------|
| `src/components/layout/header.tsx` | Removed "Blog" nav item |
| `src/components/layout/footer.tsx` | Removed 8 dead links (Careers, Health Blog, FAQs, Medical Tourism, Privacy, Terms, Disclaimer, Sitemap) |
| `src/app/(auth)/login/login-form.tsx` | Removed Google OAuth button, OR separator, Forgot-password link, unused Separator import |
| `src/app/(auth)/register/register-form.tsx` | Removed Google OAuth button, OR separator, unused Separator import |
| `src/app/(auth)/login/page.tsx` | Removed Terms/Privacy consent paragraph with dead links |
| `src/app/(auth)/register/page.tsx` | Removed Terms/Privacy consent paragraph with dead links |

## Intentionally Deferred

- **Social media URLs** in `siteConfig.social`: Placeholder values (facebook.com/minahospitals etc.) are externally broken but not site-dead-links. Real social accounts may exist or not — product decision, not blocking polish.
- **Footer `/billing`** link: Points to protected portal route `/billing`. Public users redirected to login. Acceptable — insurance/billing info behind auth is reasonable.
- **`/blog` admin route** only: No public blog page created. Blog remains admin-only CMS shell. Public blog page is feature work, not placeholder cleanup.

## Validation

| Gate | Result |
|------|--------|
| `bun lint` | ✅ 0 errors, 0 warnings |
| `bun run typecheck` | ✅ Clean |
| `bun run build` | ✅ 28 routes generated |
| `bun run test` | ✅ 9 files, 158 tests passed |

## Open Risks

None. All removed items were dead links or non-functional UI. No data dependencies or route generation affected.
