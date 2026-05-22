import { describe, it, expect } from "vitest"
import { getSafeRedirectPath, DEFAULT_AUTH_REDIRECT } from "@/lib/auth/redirect"

describe("getSafeRedirectPath", () => {
  it("returns fallback for undefined value", () => {
    expect(getSafeRedirectPath(undefined)).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for null value", () => {
    expect(getSafeRedirectPath(null)).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for non-string (number)", () => {
    expect(getSafeRedirectPath(42 as unknown as string)).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for non-string (FormData file)", () => {
    const file = new File([], "test.txt")
    expect(getSafeRedirectPath(file)).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for empty string", () => {
    expect(getSafeRedirectPath("")).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for whitespace-only string", () => {
    expect(getSafeRedirectPath("   ")).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("accepts valid absolute path", () => {
    expect(getSafeRedirectPath("/dashboard")).toBe("/dashboard")
  })

  it("accepts path with query params", () => {
    expect(getSafeRedirectPath("/appointments?status=pending")).toBe(
      "/appointments?status=pending"
    )
  })

  it("accepts path with hash", () => {
    expect(getSafeRedirectPath("/profile#settings")).toBe("/profile#settings")
  })

  it("accepts path with query and hash", () => {
    expect(getSafeRedirectPath("/billing?page=1#summary")).toBe(
      "/billing?page=1#summary"
    )
  })

  it("returns fallback for protocol-relative URL (//)", () => {
    expect(getSafeRedirectPath("//evil.com/phishing")).toBe(
      DEFAULT_AUTH_REDIRECT
    )
  })

  it("returns fallback for absolute URL (http)", () => {
    expect(getSafeRedirectPath("http://evil.com")).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for absolute URL (https)", () => {
    expect(getSafeRedirectPath("https://evil.com")).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for relative path without leading slash", () => {
    expect(getSafeRedirectPath("dashboard")).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for javascript: protocol", () => {
    expect(getSafeRedirectPath("javascript:alert(1)")).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it("returns fallback for data: protocol", () => {
    expect(getSafeRedirectPath("data:text/html,<script>alert(1)</script>")).toBe(
      DEFAULT_AUTH_REDIRECT
    )
  })

  it("uses custom fallback when provided", () => {
    expect(getSafeRedirectPath(null, "/home")).toBe("/home")
    expect(getSafeRedirectPath("", "/home")).toBe("/home")
    expect(getSafeRedirectPath("//evil", "/home")).toBe("/home")
  })

  it("returns custom fallback for empty value", () => {
    expect(getSafeRedirectPath("   ", "/portal")).toBe("/portal")
  })

  it("accepts deep nested path", () => {
    expect(getSafeRedirectPath("/admin/doctors/edit/123")).toBe(
      "/admin/doctors/edit/123"
    )
  })

  it("accepts path with encoded characters", () => {
    expect(getSafeRedirectPath("/search?q=hello%20world")).toBe(
      "/search?q=hello%20world"
    )
  })

  it("preserves paths with colons (valid relative URL)", () => {
    // /something:path is a valid relative URL with a scheme, not an open redirect
    expect(getSafeRedirectPath("/something:path")).toBe("/something:path")
  })

  it("strips newline characters (safe against header injection)", () => {
    // URL constructor strips newlines, spaces become %20. No header injection possible.
    const result = getSafeRedirectPath("/dashboard\nLocation: http://evil.com")
    expect(result).not.toContain("\n")
    expect(result.startsWith("/")).toBe(true)
    expect(result).toBe("/dashboardLocation:%20http://evil.com")
  })
})
