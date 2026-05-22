import { test, expect } from "@playwright/test"

test.describe("Contact Page", () => {
  test("loads and shows contact form", async ({ page }) => {
    await page.goto("/contact")

    await expect(page).toHaveTitle(/Contact|MINA/)

    // Header + Footer
    await expect(page.locator("header")).toBeVisible()
    await expect(page.locator("footer")).toBeVisible()

    // Contact form should exist
    const form = page.locator("form")
    await expect(form).toBeVisible()

    // Form fields
    const nameInput = form.locator("input[name='name'], input[id*='name']")
    const emailInput = form.locator("input[type='email'], input[name='email'], input[id*='email']")
    const messageField = form.locator("textarea")

    await expect(nameInput.first()).toBeVisible()
    await expect(emailInput.first()).toBeVisible()
    await expect(messageField.first()).toBeVisible()
  })

  test("displays contact info", async ({ page }) => {
    await page.goto("/contact")

    const bodyText = await page.locator("main").innerText()

    // Should include phone or email
    expect(bodyText).toMatch(/040|2353|info@mina|phone/i)
  })
})
