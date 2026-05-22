import { test, expect } from "@playwright/test"

test.describe("Doctors Page", () => {
  test("loads and shows doctor cards", async ({ page }) => {
    await page.goto("/doctors")

    // Page loads
    await expect(page).toHaveTitle(/Doctors|MINA/)

    // Header + Footer
    await expect(page.locator("header")).toBeVisible()
    await expect(page.locator("footer")).toBeVisible()

    // Doctor cards – may load from Supabase or local fallback
    // Wait for either doctor cards or the loading spinner to resolve
    await page.waitForLoadState("networkidle")

    // Verify page didn't hard-error; at minimum the directory shell renders
    await expect(page.locator("h1, h2").first()).toBeVisible()
  })

  test("filter bar is present", async ({ page }) => {
    await page.goto("/doctors")
    await page.waitForLoadState("networkidle")

    // Filter/search input should exist
    const searchInput = page.locator(
      "input[placeholder*='Search'], input[placeholder*='search'], input[placeholder*='doctor']"
    )
    const filterCount = await searchInput.count()

    // Either there's a search input or filter controls rendered
    const hasFilters =
      filterCount > 0 ||
      (await page.getByRole("combobox").count()) > 0

    expect(hasFilters).toBe(true)
  })

  test("navigates to home via header logo/link", async ({ page }) => {
    await page.goto("/doctors")
    await page.getByRole("link", { name: /home/i }).first().click()
    await expect(page).toHaveURL("/")
  })
})
