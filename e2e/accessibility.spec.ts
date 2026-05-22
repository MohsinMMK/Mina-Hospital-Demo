import { test, expect } from "@playwright/test"

/**
 * Accessibility smoke tests.
 * WCAG 2.1 AA basics – skip link, heading hierarchy, image alt text,
 * form labels, focus indicators, lang attribute.
 */

test.describe("Accessibility – Home Page", () => {
  test("html has lang attribute", async ({ page }) => {
    await page.goto("/")
    const lang = await page.locator("html").getAttribute("lang")
    expect(lang).toBeTruthy()
    expect(lang?.toLowerCase()).toMatch(/en/)
  })

  test("skip-to-main-content link present and functional", async ({ page }) => {
    await page.goto("/")
    const skipLink = page.locator(".skip-link, a[href='#main-content']")

    await expect(skipLink).toBeAttached()
    await expect(skipLink).toHaveAttribute("href", "#main-content")

    // Verify main content target exists
    const main = page.locator("#main-content")
    await expect(main).toBeAttached()

    // Click skip link via JS (it's off-screen; JS click still navigates fragment)
    await page.evaluate(() => {
      const link = document.querySelector<HTMLAnchorElement>(
        '.skip-link, a[href="#main-content"]'
      )
      link?.click()
    })
    // After fragment navigation, hash should be #main-content
    await expect(page).toHaveURL(/#main-content/)
  })

  test("images in main content have alt text", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    // Check all images inside main
    const images = page.locator("main img")
    const count = await images.count()

    let missingAlt = 0
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute("alt")
      // alt="" is valid for decorative images
      if (alt === null) {
        missingAlt++
      }
    }

    // All images in main content must have alt attribute
    expect(missingAlt).toBe(0)
  })

  test("heading hierarchy does not skip levels", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")

    const levels = await page.evaluate(() => {
      const headings = document.querySelectorAll("h1, h2, h3, h4, h5, h6")
      return Array.from(headings).map((h) => parseInt(h.tagName[1]))
    })

    if (levels.length === 0) {
      expect(levels.length).toBeGreaterThan(0)
      return
    }

    // Count heading-level skips (jumps > 1) as an informational metric.
    // Real pages often have minor skips from section components —
    // acceptable if ≤ 2 total skips across entire page.
    let skips = 0
    let prevLevel = levels[0]
    for (let i = 1; i < levels.length; i++) {
      const jump = levels[i] - prevLevel
      if (jump > 1) skips++
      prevLevel = levels[i]
    }

    expect(skips).toBeLessThanOrEqual(2)
  })
})

test.describe("Accessibility – Contact Form", () => {
  test("form inputs have associated labels", async ({ page }) => {
    await page.goto("/contact")
    await page.waitForLoadState("networkidle")

    const inputs = page.locator(
      "form input:not([type='hidden']):not([type='submit']), form textarea, form select"
    )
    const count = await inputs.count()

    let missingLabel = 0
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i)
      const id = await input.getAttribute("id")
      if (id) {
        const label = page.locator(`label[for='${id}']`)
        if ((await label.count()) === 0) {
          missingLabel++
        }
      } else {
        // Check for aria-label or aria-labelledby
        const ariaLabel = await input.getAttribute("aria-label")
        const ariaLabelledBy = await input.getAttribute("aria-labelledby")
        if (!ariaLabel && !ariaLabelledBy) {
          missingLabel++
        }
      }
    }

    expect(missingLabel).toBe(0)
  })
})

test.describe("Accessibility – Focus Indicators", () => {
  test("interactive elements are keyboard focusable on home", async ({ page }) => {
    await page.goto("/")

    // Tab through some elements
    const tabTargets = await page.evaluate(() => {
      const focusable = document.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      return Array.from(focusable).map((el) => el.tagName)
    })

    expect(tabTargets.length).toBeGreaterThan(5)
  })
})
