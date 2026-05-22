import { test, expect } from "@playwright/test"

test.describe("Home Page", () => {
  test("loads successfully and shows header, hero, footer", async ({ page }) => {
    await page.goto("/")

    // Page title
    await expect(page).toHaveTitle(/MINA/)

    // Skip-to-content link (a11y)
    const skipLink = page.locator(".skip-link")
    await expect(skipLink).toBeVisible()
    await expect(skipLink).toHaveAttribute("href", "#main-content")

    // Header navigation
    const header = page.locator("header")
    await expect(header).toBeVisible()

    // Main content area
    const main = page.locator("#main-content")
    await expect(main).toBeVisible()

    // Footer
    const footer = page.locator("footer")
    await expect(footer).toBeVisible()
  })

  test("displays key homepage sections", async ({ page }) => {
    await page.goto("/")

    // Hero – expect a heading
    const headings = page.locator("h1, h2")
    const headingTexts = await headings.allTextContents()
    const joined = headingTexts.join(" ").toLowerCase()

    expect(joined).toContain("mina")

    // CTA link to book appointment
    const bookLink = page.locator("a[href='/book-appointment']")
    const count = await bookLink.count()
    expect(count).toBeGreaterThanOrEqual(1)
  })

  test("navigates to doctors page via header link", async ({ page }) => {
    // Use desktop viewport so the "Doctors" nav link is visible
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto("/")
    await page.getByRole("link", { name: "Doctors" }).first().click()
    await expect(page).toHaveURL(/\/doctors/)
  })
})
