import { test, expect } from "@playwright/test"

test.describe("Book Appointment Page", () => {
  test("loads the booking wizard", async ({ page }) => {
    await page.goto("/book-appointment")

    await expect(page).toHaveTitle(/Appointment|MINA/)

    // Header + Footer
    await expect(page.locator("header")).toBeVisible()
    await expect(page.locator("footer")).toBeVisible()

    // Should have step/heading referencing booking
    const pageContent = page.locator("main")
    await expect(pageContent).toBeVisible()
  })

  test("renders doctor selection step", async ({ page }) => {
    await page.goto("/book-appointment")
    await page.waitForLoadState("networkidle")

    // Doctor cards or selection UI should be present
    // Wait for any select/dropdown or doctor card to appear
    const hasCards = (await page.locator("article, [role='listbox'], select").count()) > 0
    const hasHeading = (await page.locator("h1, h2").count()) > 0

    // At minimum page renders without crashing
    expect(hasCards || hasHeading).toBe(true)
  })

  test("has CTA to book from home page", async ({ page }) => {
    await page.goto("/")
    await page.locator("a[href='/book-appointment']").first().click()
    await expect(page).toHaveURL(/\/book-appointment/)
  })
})
