# Phase 5 UX/Accessibility/Runtime Review

**Date:** 2026-05-22
**Scope:** Uncommitted Phase 5A changes + full-source inspection for blockers
**Build:** `bun run build` — successful, no errors
**Typecheck:** `tsc --noEmit` — clean, no errors
**Lint:** `eslint` — 0 errors, 0 warnings

---

## Blocker 1: Broken Link — `/doctors/${doctor.slug}` Route Missing

**Severity:** Critical — every doctor card on homepage, /doctors, and /services/[slug] links to 404.

- **File:** `src/components/shared/doctor-card.tsx`, line ~97
- **Offending code:**
  ```tsx
  <Link href={`/doctors/${doctor.slug}`} className="hover:text-[#3b82f6] transition-colors">
    {doctor.name}
  </Link>
  ```
- **Evidence:** No `src/app/(public)/doctors/[slug]/page.tsx` exists. Build output shows no `/doctors/[slug]` route. Grep confirms only `doctors/page.tsx` (directory listing) and `admin/doctors/page.tsx` exist.
- **Impact:** Users clicking any doctor's name get a 404. This affects the doctors directory, homepage specialists section, and specialty detail pages.
- **Fix:** Either create `src/app/(public)/doctors/[slug]/page.tsx`, remove the `<Link>`, or make the name non-clickable until the detail page is built.

---

## Blocker 2: Interactive Filter Badges Not Keyboard-Accessible

**Severity:** High — WCAG 2.1 AA violation (keyboard operability).

Multiple filter badge elements use `<Badge>` (renders as `<div>`) with `onClick` handlers but lack keyboard support:

### Location 1: `src/components/shared/filter-bar.tsx`, lines 159–167, 173–181
```tsx
<Badge
  key={filterId}
  variant="secondary"
  className="bg-[#2853aa]/10 text-[#2853aa] hover:bg-[#2853aa]/20 cursor-pointer px-3 py-1.5"
  onClick={() => onFilterChange(filterId, "all")}
>
```

### Location 2: `src/app/(public)/book-appointment/book-appointment-client.tsx`, lines 216–224, 227–235, 238–244
```tsx
<Badge
  variant="secondary"
  className="bg-[#2853aa]/10 text-[#2853aa] hover:bg-[#2853aa]/20 cursor-pointer px-3 py-1.5"
  onClick={() => setSelectedSpecialty("all")}
>
```

### Location 3: `src/app/(public)/services/page.tsx`, lines 136–144, 147–155
Same pattern.

**Missing on all:**
- `role="button"`
- `tabIndex={0}`
- `onKeyDown` handler for Enter/Space
- `aria-label` describing the removal action (e.g., "Remove specialty filter")

**Impact:** Screen-reader users cannot identify these as interactive. Keyboard users cannot focus or activate them.

**Fix:** Apply `role="button"`, `tabIndex={0}`, `onKeyDown`, and `aria-label` to all clickable `<Badge>` filter pills.

---

## Blocker 3: Palette Contradiction — CLAUDE.md vs Actual CSS/Code

**Severity:** High — design-system inconsistency across entire codebase.

### What CLAUDE.md Claims
```
/* Note: Site follows a strict 2-color palette (Blue + Cloud Dancer/White). 
   Deep Blue, Red (Emergency), and Gold (Accent) have been removed. */

--primary: #3b82f6; /* Vibrant Blue */
--primary-light: #f0eee9; /* Cloud Dancer */
```

### What `src/app/globals.css` Actually Defines
```css
--primary: 220 62% 41%; /* Blue #2853aa */
--secondary: 217 91% 60%; /* Vibrant Blue #3b82f6 */
--accent: 217 91% 60%; /* Vibrant Blue #3b82f6 */
```

### What Components Actually Use
100+ locations in the codebase use `#2853aa` (the "removed" deep blue), including:

| Usage Pattern | Example File | Approx. Count |
|---|---|---|
| `text-[#2853aa]` | headings everywhere | 40+ |
| `bg-[#2853aa]` | section backgrounds, sidebar | 20+ |
| `bg-[#2853aa]/10` | icon containers, badges | 25+ |
| `border-[#2853aa]` | loading spinners, borders | 5+ |

Meanwhile, `#3b82f6` is used for header background, footer background, hero buttons, CTA sections.

**Evidence files:**
- `src/app/globals.css:11` — `--primary: 220 62% 41%; /* Blue #2853aa */`
- `src/app/(public)/about/page.tsx:214` — `text-[#2853aa]`
- `src/app/(public)/services/[slug]/page.tsx` — 5+ instances of `text-[#2853aa]`
- `src/app/(public)/doctors/doctors-directory-client.tsx:195` — `text-[#2853aa]`
- `src/components/sections/faq.tsx:76` — `text-[#2853aa]`
- `src/components/layout/header.tsx` — `bg-[#3b82f6]` (correct per spec)
- `src/components/layout/footer.tsx` — `bg-[#3b82f6]` (correct per spec)

**Impact:** Two different blues used inconsistently — some pages use `#2853aa` for headings, others use `#3b82f6`. Visual identity fractured.

**Fix:** Either (a) update CLAUDE.md to reflect actual three-blue system (`#2853aa` primary, `#3b82f6` secondary/accent), or (b) migrate all `#2853aa` references to `#3b82f6` per the stated spec and update CSS variables to match. Option (b) is cleaner given the stated intent.

---

## Note 1: CartoonButton Focus Ring vs Shadow Conflict

**Not a blocker** but worth noting: `CartoonButton` uses `focus:outline-none` + `focus-visible:ring-2` alongside a permanent `shadow-[0_4px_0_0_#2563eb]`. Both use `box-shadow`. When `:focus-visible` activates, the `ring-2` `box-shadow` wins (higher pseudo-class specificity), so the 3D bottom-shadow disappears on focus. The focus ring does render, so it's technically accessible. The visual jerk is the only concern.

- **File:** `src/components/ui/cartoon-button.tsx`, line ~60

---

## Note 2: Footer `/billing` Link Points to Protected Route

- **File:** `src/components/layout/footer.tsx`, line ~55
```tsx
{ name: "Insurance & Billing", href: "/billing" },
```
`/billing` is a protected portal route. Unauthenticated users will be redirected to `/login` with no context about why. Consider linking to a public billing-info page or removing until one exists.

---

## Note 3: Heading Hierarchy in Hero Section

- **File:** `src/components/sections/hero.tsx`, line ~99
```tsx
<h1>Your Health, Our Priority</h1>    <!-- h1 ✓ -->
...
<h3>Quick Appointment</h3>              <!-- h3 skips h2 -->
```
The "Quick Appointment" card uses `<h3>` without any `<h2>` between it and the `<h1>`. WCAG requires headings not skip levels. Move to `<h2>` or restructure.

---

## Note 4: Testimonials Image alt Text — OK but Assessed

- **File:** `src/components/sections/testimonials.tsx`, line ~97
```tsx
<Image src={testimonials[current].image} alt={testimonials[current].name} ... />
```
Patient name used as alt text. Adequate but not descriptive of image content. Not a WCAG violation — just a note.

---

## Summary

| # | Type | Severity | Description |
|---|---|---|---|
| 1 | Blocker | Critical | `/doctors/${slug}` route 404 — all doctor name links broken |
| 2 | Blocker | High | Filter badge pills not keyboard-accessible (no role/tabIndex/key handlers) |
| 3 | Blocker | High | Palette contradiction: spec says `#3b82f6`-only, code uses `#2853aa` 100+ times |
| — | Note | Low | CartoonButton shadow/focus-ring box-shadow conflict |
| — | Note | Low | Footer `/billing` links to protected route |
| — | Note | Low | Hero section skips h2 level |

**Build/type:** Clean. No runtime errors detected in build output.
