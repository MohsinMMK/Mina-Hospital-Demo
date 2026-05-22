import { describe, it, expect } from "vitest"
import {
  loginSchema,
  registerSchema,
} from "@/lib/validation/auth"

describe("loginSchema", () => {
  it("accepts valid login input", () => {
    const result = loginSchema.safeParse({
      email: "patient@example.com",
      password: "secret123",
    })
    expect(result.success).toBe(true)
  })

  it("accepts login with optional redirectTo", () => {
    const result = loginSchema.safeParse({
      email: "patient@example.com",
      password: "secret123",
      redirectTo: "/dashboard",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.redirectTo).toBe("/dashboard")
    }
  })

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "secret123",
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty email", () => {
    const result = loginSchema.safeParse({
      email: "",
      password: "secret123",
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "patient@example.com",
      password: "",
    })
    expect(result.success).toBe(false)
  })

  it("rejects missing email field", () => {
    const result = loginSchema.safeParse({
      password: "secret123",
    })
    expect(result.success).toBe(false)
  })

  it("rejects missing password field", () => {
    const result = loginSchema.safeParse({
      email: "patient@example.com",
    })
    expect(result.success).toBe(false)
  })

  it("strips extra fields", () => {
    const result = loginSchema.safeParse({
      email: "patient@example.com",
      password: "secret123",
      injected: "malicious",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).not.toHaveProperty("injected")
    }
  })
})

describe("registerSchema", () => {
  const validInput = {
    fullName: "John Doe",
    phone: "+1 555-123-4567",
    email: "john@example.com",
    password: "SecurePass1",
    confirmPassword: "SecurePass1",
  }

  it("accepts valid registration input", () => {
    const result = registerSchema.safeParse(validInput)
    expect(result.success).toBe(true)
  })

  it("accepts valid input with redirectTo", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      redirectTo: "/appointments",
    })
    expect(result.success).toBe(true)
  })

  it("rejects name shorter than 2 characters", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      fullName: "J",
    })
    expect(result.success).toBe(false)
  })

  it("rejects name longer than 120 characters", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      fullName: "A".repeat(121),
    })
    expect(result.success).toBe(false)
  })

  it("trims whitespace from name", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      fullName: "  Jane Doe  ",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.fullName).toBe("Jane Doe")
    }
  })

  it("rejects invalid phone format", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      phone: "abc",
    })
    expect(result.success).toBe(false)
  })

  it("rejects phone shorter than 7 characters", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      phone: "12345",
    })
    expect(result.success).toBe(false)
  })

  it("rejects phone longer than 20 characters", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      phone: "1".repeat(21),
    })
    expect(result.success).toBe(false)
  })

  it("accepts various valid phone formats", () => {
    const phones = [
      "+1 555 123 4567",
      "555-123-4567",
      "(555) 123 4567",
      "5551234567",
      "+44 7911 123456",
    ]
    for (const phone of phones) {
      const result = registerSchema.safeParse({ ...validInput, phone })
      expect(result.success).toBe(true)
    }
  })

  it("rejects password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      password: "Ab1",
      confirmPassword: "Ab1",
    })
    expect(result.success).toBe(false)
  })

  it("rejects password without lowercase letter", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      password: "SECUREPASS1",
      confirmPassword: "SECUREPASS1",
    })
    expect(result.success).toBe(false)
  })

  it("rejects password without uppercase letter", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      password: "securepass1",
      confirmPassword: "securepass1",
    })
    expect(result.success).toBe(false)
  })

  it("rejects password without number", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      password: "SecurePass",
      confirmPassword: "SecurePass",
    })
    expect(result.success).toBe(false)
  })

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      password: "SecurePass1",
      confirmPassword: "SecurePass2",
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty confirmPassword", () => {
    const result = registerSchema.safeParse({
      ...validInput,
      confirmPassword: "",
    })
    expect(result.success).toBe(false)
  })
})
