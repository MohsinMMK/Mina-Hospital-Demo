import { describe, it, expect } from "vitest"
import {
  isPublicAppointmentTimeSlot,
  parsePublicAppointmentDate,
  isPublicAppointmentDateAllowed,
} from "@/lib/data/appointments"

describe("isPublicAppointmentTimeSlot", () => {
  it("returns true for valid morning slot", () => {
    expect(isPublicAppointmentTimeSlot("09:00 AM")).toBe(true)
  })

  it("returns true for valid afternoon slot", () => {
    expect(isPublicAppointmentTimeSlot("02:30 PM")).toBe(true)
  })

  it("returns true for last slot", () => {
    expect(isPublicAppointmentTimeSlot("05:30 PM")).toBe(true)
  })

  it("returns false for invalid time", () => {
    expect(isPublicAppointmentTimeSlot("08:00 AM")).toBe(false)
  })

  it("returns false for empty string", () => {
    expect(isPublicAppointmentTimeSlot("")).toBe(false)
  })

  it("returns false for random string", () => {
    expect(isPublicAppointmentTimeSlot("hello")).toBe(false)
  })

  it("returns false for 24-hour format", () => {
    expect(isPublicAppointmentTimeSlot("14:00")).toBe(false)
  })

  it("returns false for midnight", () => {
    expect(isPublicAppointmentTimeSlot("12:00 AM")).toBe(false)
  })
})

describe("parsePublicAppointmentDate", () => {
  it("parses valid YYYY-MM-DD string", () => {
    const result = parsePublicAppointmentDate("2026-06-15")
    expect(result).toBeInstanceOf(Date)
    expect(result!.getFullYear()).toBe(2026)
    expect(result!.getMonth()).toBe(5) // June is 0-indexed
    expect(result!.getDate()).toBe(15)
  })

  it("returns null for invalid format", () => {
    expect(parsePublicAppointmentDate("15-06-2026")).toBeNull()
  })

  it("returns null for non-date string", () => {
    expect(parsePublicAppointmentDate("not-a-date")).toBeNull()
  })

  it("returns null for empty string", () => {
    expect(parsePublicAppointmentDate("")).toBeNull()
  })

  it("returns null for impossible date (Feb 30)", () => {
    expect(parsePublicAppointmentDate("2026-02-30")).toBeNull()
  })

  it("returns null for month 13", () => {
    expect(parsePublicAppointmentDate("2026-13-01")).toBeNull()
  })

  it("returns null for day 0", () => {
    expect(parsePublicAppointmentDate("2026-01-00")).toBeNull()
  })

  it("handles leap year Feb 29", () => {
    const result = parsePublicAppointmentDate("2024-02-29")
    expect(result).toBeInstanceOf(Date)
  })

  it("returns null for non-leap-year Feb 29", () => {
    expect(parsePublicAppointmentDate("2025-02-29")).toBeNull()
  })

  it("handles year-month-day with zero-padding", () => {
    const result = parsePublicAppointmentDate("2026-01-05")
    expect(result).toBeInstanceOf(Date)
    expect(result!.getMonth()).toBe(0)
    expect(result!.getDate()).toBe(5)
  })
})

describe("isPublicAppointmentDateAllowed", () => {
  // Mock "now" to a known Monday: 2026-05-18 (Monday)
  const now = new Date(2026, 4, 18) // May 18, 2026 (Monday)

  it("returns true for today (Monday)", () => {
    expect(isPublicAppointmentDateAllowed("2026-05-18", now)).toBe(true)
  })

  it("returns true for tomorrow (Tuesday)", () => {
    expect(isPublicAppointmentDateAllowed("2026-05-19", now)).toBe(true)
  })

  it("returns true for Saturday", () => {
    // May 23, 2026 is Saturday
    expect(isPublicAppointmentDateAllowed("2026-05-23", now)).toBe(true)
  })

  it("returns false for Sunday", () => {
    // May 24, 2026 is Sunday
    expect(isPublicAppointmentDateAllowed("2026-05-24", now)).toBe(false)
  })

  it("returns false for yesterday", () => {
    expect(isPublicAppointmentDateAllowed("2026-05-17", now)).toBe(false)
  })

  it("returns false for invalid date format", () => {
    expect(isPublicAppointmentDateAllowed("not-a-date", now)).toBe(false)
  })

  it("returns false for empty string", () => {
    expect(isPublicAppointmentDateAllowed("", now)).toBe(false)
  })

  it("defaults now parameter correctly", () => {
    // Test with a date far in the future - should be true unless it's Sunday
    const far = "2099-01-15"
    // Jan 15, 2099 is a Thursday
    const result = isPublicAppointmentDateAllowed(far)
    expect(result).toBe(true)
  })
})
