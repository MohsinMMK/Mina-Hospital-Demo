import { describe, it, expect } from "vitest"
import {
  getInitials,
  getRoleLabel,
  getMetadataString,
  collectError,
  getRelationName,
} from "@/lib/data/admin"

describe("getInitials", () => {
  it("returns initials from full name", () => {
    expect(getInitials("John Doe", "john@example.com")).toBe("JD")
  })

  it("returns initials from three-part name", () => {
    expect(getInitials("Mary Jane Smith", "mary@example.com")).toBe("MJ")
  })

  it("returns single initial for single name", () => {
    expect(getInitials("Alice", "alice@example.com")).toBe("A")
  })

  it("handles extra whitespace", () => {
    expect(getInitials("  John   Doe  ", "john@example.com")).toBe("JD")
  })

  it("falls back to email prefix when name is empty", () => {
    // "john.doe" has no whitespace → treated as single part → first letter "J"
    expect(getInitials("", "john.doe@example.com")).toBe("J")
  })

  it("uses first letter of email prefix when name empty", () => {
    // Email prefix with dot separator still counts as one part (no whitespace split)
    expect(getInitials("", "jane.smith@test.com")).toBe("J")
  })

  it("uses first letter for single-part email prefix", () => {
    expect(getInitials("", "noatsign")).toBe("N")
  })

  it("falls back to Admin and returns A when both name and email are empty", () => {
    // source becomes "Admin" → single word → first letter "A".
    // The "|| AD" fallback only triggers when mapped result is empty string.
    const result = getInitials("", "")
    expect(result).toBe("A")
  })

  it("lowercases initials to uppercase", () => {
    expect(getInitials("john doe", "email@test.com")).toBe("JD")
  })

  it("takes first 2 parts only", () => {
    expect(getInitials("A B C D", "test@test.com")).toBe("AB")
  })
})

describe("getRoleLabel", () => {
  it("converts snake_case to Title Case", () => {
    expect(getRoleLabel("super_admin")).toBe("Super Admin")
  })

  it("handles single word role", () => {
    expect(getRoleLabel("admin")).toBe("Admin")
  })

  it("handles multiple underscores", () => {
    expect(getRoleLabel("head_of_staff")).toBe("Head Of Staff")
  })

  it("handles empty string", () => {
    expect(getRoleLabel("")).toBe("")
  })
})

describe("getMetadataString", () => {
  it("returns trimmed string when valid", () => {
    expect(getMetadataString("  Hello  ")).toBe("Hello")
  })

  it("returns null for empty string", () => {
    expect(getMetadataString("")).toBeNull()
  })

  it("returns null for whitespace-only string", () => {
    expect(getMetadataString("   ")).toBeNull()
  })

  it("returns null for non-string values", () => {
    expect(getMetadataString(42)).toBeNull()
    expect(getMetadataString(null)).toBeNull()
    expect(getMetadataString(undefined)).toBeNull()
    expect(getMetadataString({})).toBeNull()
    expect(getMetadataString(true)).toBeNull()
  })
})

describe("collectError", () => {
  it("adds error message to array when error has message", () => {
    const errors: string[] = []
    collectError(errors, "Label", { message: "Something broke" })
    expect(errors).toEqual(["Label: Something broke"])
  })

  it("does not add when error is null", () => {
    const errors: string[] = []
    collectError(errors, "Label", null)
    expect(errors).toEqual([])
  })

  it("does not add when error has no message", () => {
    const errors: string[] = []
    collectError(errors, "Label", {} as { message?: string })
    expect(errors).toEqual([])
  })

  it("does not add when error message is undefined", () => {
    const errors: string[] = []
    collectError(errors, "Label", { message: undefined } as unknown as {
      message?: string
    })
    expect(errors).toEqual([])
  })

  it("appends to existing errors", () => {
    const errors = ["existing error"]
    collectError(errors, "New", { message: "additional" })
    expect(errors).toEqual(["existing error", "New: additional"])
  })
})

describe("getRelationName", () => {
  it("returns name from single relation object", () => {
    expect(getRelationName({ name: "Cardiology" })).toBe("Cardiology")
  })

  it("returns name from first element of array relation", () => {
    expect(getRelationName([{ name: "Orthopedics" }])).toBe("Orthopedics")
  })

  it("returns Unassigned for empty array", () => {
    expect(getRelationName([])).toBe("Unassigned")
  })

  it("returns Unassigned for non-object in array", () => {
    expect(getRelationName(["string"])).toBe("Unassigned")
  })

  it("returns Unassigned for object without name", () => {
    expect(getRelationName({ id: 1 })).toBe("Unassigned")
  })

  it("returns Unassigned for null", () => {
    expect(getRelationName(null)).toBe("Unassigned")
  })

  it("returns Unassigned for undefined", () => {
    expect(getRelationName(undefined)).toBe("Unassigned")
  })

  it("returns Unassigned for primitive", () => {
    expect(getRelationName(42)).toBe("Unassigned")
  })

  it("returns Unassigned when name is not a string", () => {
    expect(getRelationName({ name: 123 })).toBe("Unassigned")
  })
})
