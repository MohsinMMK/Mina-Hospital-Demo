# Phase 4 — Review + Fix

## Review Summary
Reviewed all test files (9 unit + 6 e2e), configs, and production code touched by Phase 4. Found 4 issues — 1 critical production bug, 3 minor.

## Issues Found & Fixed

### 1. CRITICAL: `getDoctorsForSpecialties` substring false-positive bug
**File:** `src/lib/data/doctors.ts`

**Problem:** Function used bidirectional substring matching (`specialty.includes(doctorSpecialty) || doctorSpecialty.includes(specialty)`). Searching for "ENT" matched "Dental Surgery" doctors because "Dental" contains "ent". Searching for "Obstetrics" also matched "Obstetrics & Gynecology" which may or may not be intended.

**Fix:** Changed to exact case-insensitive match using `Set`:
```ts
export function getDoctorsForSpecialties(specialties: string[], doctors = fallbackDoctors) {
  const normalized = new Set(specialties.map((s) => s.toLowerCase()))
  return doctors.filter((doctor) =>
    normalized.has(doctor.specialty.toLowerCase())
  )
}
```
Call sites verified: `services/[slug]/page.tsx` passes `specialty.doctorSpecialties` which contains exact specialty names. No breakage.

**Tests updated:**
- "matches partial specialty names" → "returns empty for partial match (exact match only)"
- "returns doctors matching given specialties" → checks exact specialty value
- Added: "matches full specialty name exactly" for "Obstetrics & Gynecology"
- Added: "ENT specialty does not match Dental Surgery doctors" regression test

### 2. MINOR: Implementation-detail test in services.test.ts
**File:** `src/lib/__tests__/services.test.ts`

**Problem:** Test "returns services from start of array" checked positional equality (`featured[0].name === all[0].name`). This tests internal implementation, not contract.

**Fix:** Replaced with contract-based test "returns services in stable order" verifying all returned services exist in full list and no duplicates.

### 3. MINOR: Accessibility alt-text tolerance too loose
**File:** `e2e/accessibility.spec.ts`

**Problem:** `expect(missingAlt).toBeLessThanOrEqual(2)` allowed up to 2 images without alt text, masking accessibility issues.

**Fix:** Changed to `expect(missingAlt).toBe(0)` — all images in main content must have alt attribute.

### 4. ACKNOWLEDGED: admin.ts module-level Next.js imports in test env
**File:** `src/lib/data/admin.ts`

**Observation:** `admin.ts` has `import "server-only"` (mocked via vitest alias) but also imports `next/navigation` and Supabase clients at module level. Tests only call exported pure functions, but module-level evaluation runs in jsdom. Works now because Next.js 16 handles this in test environment. Acceptable risk for now.

## Validation

| Gate | Result |
|------|--------|
| `bun lint` | ✅ 0 errors, 0 warnings |
| `bun run typecheck` | ✅ Clean |
| `bun run test` | ✅ 9 files, 158 tests passed |
| `bun run build` | ✅ Compiled successfully |

## Test Suite Summary

```
Unit (9 files, 158 tests):
  admin-helpers.test.ts      32 tests
  appointments.test.ts       26 tests
  auth-redirect.test.ts      22 tests
  auth-validation.test.ts    23 tests
  contact-validation.test.ts 19 tests
  doctors.test.ts            16 tests  ← updated
  services.test.ts            8 tests  ← updated
  specialties.test.ts         9 tests
  utils.test.ts               4 tests

E2E (6 files, 26 tests):
  home.spec.ts                3 tests
  doctors.spec.ts             3 tests
  booking.spec.ts             3 tests
  contact.spec.ts             2 tests
  auth-redirects.spec.ts      9 tests
  accessibility.spec.ts       6 tests  ← updated
```

## Remaining Risks
- No component render tests (DoctorCard with jsdom) — deps installed but tests not written
- `auth-redirects.spec.ts` behavior depends on Supabase env vars being set or not
- admin.ts module-level imports in test env work now but could break with Next.js updates
- Playwright browsers not installed yet (`bunx playwright install` needed)
