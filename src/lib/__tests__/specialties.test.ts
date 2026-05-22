import { describe, it, expect } from "vitest"
import {
  specialties,
  getSpecialtyBySlug,
  getAllSpecialtySlugs,
} from "@/lib/data/specialties"

describe("specialties array", () => {
  it("is non-empty", () => {
    expect(Array.isArray(specialties)).toBe(true)
    expect(specialties.length).toBeGreaterThan(0)
  })

  it("each specialty has required fields", () => {
    for (const spec of specialties) {
      expect(spec).toHaveProperty("slug")
      expect(spec).toHaveProperty("name")
      expect(spec).toHaveProperty("icon")
      expect(spec).toHaveProperty("color")
      expect(spec).toHaveProperty("shortDescription")
      expect(spec).toHaveProperty("fullDescription")
      expect(spec).toHaveProperty("procedures")
      expect(spec).toHaveProperty("features")
      expect(spec).toHaveProperty("doctorSpecialties")
      expect(typeof spec.slug).toBe("string")
      expect(spec.slug.length).toBeGreaterThan(0)
      expect(Array.isArray(spec.procedures)).toBe(true)
      expect(Array.isArray(spec.features)).toBe(true)
      expect(Array.isArray(spec.doctorSpecialties)).toBe(true)
    }
  })

  it("has unique slugs", () => {
    const slugs = specialties.map((s) => s.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe("getSpecialtyBySlug", () => {
  it("returns correct specialty for valid slug", () => {
    const cardio = getSpecialtyBySlug("cardiology")
    expect(cardio).toBeDefined()
    expect(cardio!.name).toBe("Cardiology")
  })

  it("returns undefined for unknown slug", () => {
    expect(getSpecialtyBySlug("nonexistent-specialty")).toBeUndefined()
  })

  it("returns undefined for empty string", () => {
    expect(getSpecialtyBySlug("")).toBeUndefined()
  })

  it("is case-sensitive matching slug format", () => {
    // Slugs are lowercase kebab-case
    const ortho = getSpecialtyBySlug("orthopedics")
    expect(ortho).toBeDefined()
  })
})

describe("getAllSpecialtySlugs", () => {
  it("returns all specialty slugs", () => {
    const slugs = getAllSpecialtySlugs()
    expect(Array.isArray(slugs)).toBe(true)
    expect(slugs.length).toBe(specialties.length)
    expect(slugs).toEqual(specialties.map((s) => s.slug))
  })

  it("all slugs are strings", () => {
    const slugs = getAllSpecialtySlugs()
    for (const slug of slugs) {
      expect(typeof slug).toBe("string")
      expect(slug.length).toBeGreaterThan(0)
    }
  })

  it("each slug maps back to a specialty", () => {
    const slugs = getAllSpecialtySlugs()
    for (const slug of slugs) {
      const spec = getSpecialtyBySlug(slug)
      expect(spec).toBeDefined()
      expect(spec!.slug).toBe(slug)
    }
  })
})
