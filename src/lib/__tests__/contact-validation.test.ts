import { describe, it, expect } from "vitest"
import { contactFormSchema } from "@/lib/validation/contact"

describe("contactFormSchema", () => {
  const validInput = {
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1 555-123-4567",
    subject: "Appointment Inquiry",
    message: "I would like to schedule an appointment with Dr. Smith.",
  }

  it("accepts valid contact form input", () => {
    const result = contactFormSchema.safeParse(validInput)
    expect(result.success).toBe(true)
  })

  it("trims whitespace from name", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      name: "  Jane Smith  ",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe("Jane Smith")
    }
  })

  it("rejects empty name", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      name: "",
    })
    expect(result.success).toBe(false)
  })

  it("rejects whitespace-only name", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      name: "   ",
    })
    expect(result.success).toBe(false)
  })

  it("rejects name longer than 120 characters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      name: "A".repeat(121),
    })
    expect(result.success).toBe(false)
  })

  it("accepts name exactly 120 characters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      name: "A".repeat(120),
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty email", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      email: "",
    })
    expect(result.success).toBe(false)
  })

  it("rejects invalid email format", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      email: "not-a-valid-email",
    })
    expect(result.success).toBe(false)
  })

  it("rejects email longer than 254 characters", () => {
    // "@example.com" is 12 chars, so local part needs to hit 255 total
    const longLocal = "a".repeat(243)
    const result = contactFormSchema.safeParse({
      ...validInput,
      email: `${longLocal}@example.com`,
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty phone", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      phone: "",
    })
    expect(result.success).toBe(false)
  })

  it("rejects phone with letters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      phone: "555-ABCD-1234",
    })
    expect(result.success).toBe(false)
  })

  it("accepts phone with valid special chars (+, -, (, ), space)", () => {
    const phones = ["+1 (555) 123-4567", "5551234567", "555-123-4567"]
    for (const phone of phones) {
      const result = contactFormSchema.safeParse({ ...validInput, phone })
      expect(result.success).toBe(true)
    }
  })

  it("rejects phone longer than 30 characters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      phone: "1".repeat(31),
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty subject", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      subject: "",
    })
    expect(result.success).toBe(false)
  })

  it("rejects subject longer than 160 characters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      subject: "A".repeat(161),
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty message", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      message: "",
    })
    expect(result.success).toBe(false)
  })

  it("rejects message longer than 2000 characters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      message: "A".repeat(2001),
    })
    expect(result.success).toBe(false)
  })

  it("accepts message exactly 2000 characters", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      message: "A".repeat(2000),
    })
    expect(result.success).toBe(true)
  })

  it("strips extra fields", () => {
    const result = contactFormSchema.safeParse({
      ...validInput,
      injected: "bad",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).not.toHaveProperty("injected")
    }
  })
})
