# Code Context

## Files Retrieved
1. `src/app/(public)/book-appointment/page.tsx` (lines 1-870) - large appointment flow; all visible lint warnings are unused imports in lucide-react line.
2. `src/app/(public)/contact/page.tsx` (lines 1-272) - contact page; lint warning is unused `Link` import line.
3. `src/app/(public)/services/[slug]/page.tsx` (lines 1-674) - service detail page; warnings from async page imports plus unused UI import.
4. `src/app/(public)/services/page.tsx` (lines 1-407) - services list/filter page; one unused `siteConfig` import.
5. `src/components/layout/header.tsx` (lines 1-219) - shared header/navigation; one unused `X` icon import.
6. `src/components/sections/hero.tsx` (lines 1-163) - homepage hero; one unused `Image` import.
7. `src/components/sections/testimonials.tsx` (lines 1-175) - testimonial carousel; one unused `Button` import.
8. `src/components/shared/doctor-card.tsx` (lines 1-161) - shared doctor card; one unused `Card` import.
9. `src/components/ui/calendar.tsx` (lines 1-79) - shadcn DayPicker wrapper; one unused local variable `defaultClassNames`.
10. `src/lib/specialties.ts` (lines 1-417) - shared specialties schema/data; one unused icon import `Activity`.

## Key Code

### Exact lint findings (from `bunx eslint` on the above files)

- `src/app/(public)/book-appointment/page.tsx`
  - `Phone`, `Mail`, `ArrowRight`, `Globe` in `lucide-react` import (line 7) are never used.
  - All are safe to remove.
  - No JSX/type dependency on them.

- `src/app/(public)/contact/page.tsx`
  - `Link` from `next/link` (line 2) is never used.
  - Safe to remove.

- `src/app/(public)/services/[slug]/page.tsx`
  - `Suspense` (line 1), `Card`, `CardContent` (line 15), `Badge` (line 16) are never used.
  - All are safe to remove.

- `src/app/(public)/services/page.tsx`
  - `siteConfig` (line 35) is never used.
  - Safe to remove.

- `src/components/layout/header.tsx`
  - `X` from `lucide-react` (line 6) is never used.
  - Safe to remove.

- `src/components/sections/hero.tsx`
  - `Image` from `next/image` (line 4) is never used.
  - Safe to remove.

- `src/components/sections/testimonials.tsx`
  - `Button` from `@/components/ui/button` (line 8) is never used.
  - Safe to remove.

- `src/components/shared/doctor-card.tsx`
  - `Card` from `@/components/ui/card` (line 6) is never used.
  - Safe to remove.

- `src/components/ui/calendar.tsx`
  - `defaultClassNames` local const (line 17) is assigned but unused.
  - Safe to remove; pair with removing `getDefaultClassNames` import if const is dropped.

- `src/lib/specialties.ts`
  - `Activity` in lucide-react import block (line 9) is unused.
  - Safe to remove.

### Imports that look needed (do not remove)
- `Metadata` type imports in contact + service detail, `Link` and icon imports used directly in JSX in active components, `useState`, `useMemo`, `useSearchParams`, `CalendarIcon`, `DoctorImage`, `Calendar`, etc.

### Broader local patterns worth preserving
- Large inline data constants (`doctors`, `services`, `specialties`) drive filters and render loops; keep shape and keys stable during cleanup.
- Filter logic in `book-appointment/page.tsx` and `services/page.tsx` relies on `useMemo` with explicit dependency arrays.
- `specialties.ts` is shared lookup source (`getSpecialtyBySlug`, `getAllSpecialtySlugs`) for `services/[slug]/page.tsx` route generation and metadata.
- `Calendar` wrapper in `calendar.tsx` intentionally passes custom `classNames` and icon components into `DayPicker`; keep this structural pattern.

## Architecture
- Public pages import shared primitives and `siteConfig` for contact/metadata.
- `services/[slug]/page.tsx` dynamically renders per-specialty content using `specialties.ts` and local static doctor array for card listing.
- `book-appointment/page.tsx` is client-only multi-step wizard using local doctor dataset + `Calendar` component for date selection.
- `services/page.tsx` and `book-appointment/page.tsx` use shared UI patterns: controlled query/search filters + `Link` navigation.
- `header.tsx` provides global nav/CTAs and controls mobile sheet state.

## Start Here
Open `src/app/(public)/book-appointment/page.tsx` first because it has 4 icon import warnings plus long, dense static data/filters where cleanup can be safely isolated from other route logic.