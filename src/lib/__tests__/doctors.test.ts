import { describe, it, expect } from "vitest"
import {
  getDoctorSpecialties,
  getFeaturedDoctors,
  getDoctorsForSpecialties,
  getFallbackDoctors,
  type PublicDoctor,
} from "@/lib/data/doctors"

describe("fallbackDoctors / getFallbackDoctors", () => {
  it("returns non-empty array", () => {
    const doctors = getFallbackDoctors()
    expect(Array.isArray(doctors)).toBe(true)
    expect(doctors.length).toBeGreaterThan(0)
  })

  it("each doctor has required fields", () => {
    const doctors = getFallbackDoctors()
    for (const doc of doctors) {
      expect(doc).toHaveProperty("id")
      expect(doc).toHaveProperty("name")
      expect(doc).toHaveProperty("slug")
      expect(doc).toHaveProperty("specialty")
      expect(doc).toHaveProperty("qualification")
      expect(doc).toHaveProperty("experience")
      expect(doc).toHaveProperty("rating")
      expect(typeof doc.name).toBe("string")
      expect(doc.name.length).toBeGreaterThan(0)
      expect(doc.rating).toBeGreaterThanOrEqual(0)
      expect(doc.rating).toBeLessThanOrEqual(5)
      expect(typeof doc.available).toBe("boolean")
    }
  })
})

describe("getDoctorSpecialties", () => {
  it("returns sorted unique specialties", () => {
    const specialties = getDoctorSpecialties()
    expect(Array.isArray(specialties)).toBe(true)
    expect(specialties.length).toBeGreaterThan(0)

    // All unique
    expect(new Set(specialties).size).toBe(specialties.length)

    // Sorted alphabetically
    const sorted = [...specialties].sort()
    expect(specialties).toEqual(sorted)
  })

  it("accepts custom doctor array", () => {
    const customDoctors: PublicDoctor[] = [
      {
        id: 1,
        name: "Test Doc",
        slug: "test-doc",
        specialty: "Cardiology",
        qualification: "MD",
        experience: 10,
        rating: 4.5,
        reviews: 50,
        image: "",
        languages: ["English"],
        available: true,
      },
    ]
    const specialties = getDoctorSpecialties(customDoctors)
    expect(specialties).toEqual(["Cardiology"])
  })
})

describe("getFeaturedDoctors", () => {
  it("returns up to limit doctors", () => {
    const limit = 4
    const featured = getFeaturedDoctors(limit)
    expect(featured.length).toBeLessThanOrEqual(limit)
    expect(featured.length).toBeGreaterThan(0)
  })

  it("only returns available doctors", () => {
    const featured = getFeaturedDoctors(100)
    for (const doc of featured) {
      expect(doc.available).toBe(true)
    }
  })

  it("default limit is 6", () => {
    const featured = getFeaturedDoctors()
    expect(featured.length).toBeLessThanOrEqual(6)
  })
})

describe("getDoctorsForSpecialties", () => {
  it("returns doctors with exact matching specialty", () => {
    const doctors = getDoctorsForSpecialties(["Cardiology"])
    expect(doctors.length).toBeGreaterThan(0)
    for (const doc of doctors) {
      expect(doc.specialty).toBe("Cardiology")
    }
  })

  it("returns doctors for multiple specialties", () => {
    const doctors = getDoctorsForSpecialties(["Cardiology", "Cardiac Surgery"])
    expect(doctors.length).toBeGreaterThan(0)
    const specialties = new Set(doctors.map((d) => d.specialty))
    for (const spec of specialties) {
      expect(["Cardiology", "Cardiac Surgery"]).toContain(spec)
    }
  })

  it("returns empty for unmatched specialty", () => {
    const doctors = getDoctorsForSpecialties(["Zzzzqwerty"])
    expect(doctors).toEqual([])
  })

  it("returns empty for partial match (exact match only)", () => {
    // "Obstetrics" alone should NOT match "Obstetrics & Gynecology"
    const doctors = getDoctorsForSpecialties(["Obstetrics"])
    expect(doctors).toEqual([])
  })

  it("matches full specialty name exactly", () => {
    const doctors = getDoctorsForSpecialties(["Obstetrics & Gynecology"])
    expect(doctors.length).toBeGreaterThan(0)
    for (const doc of doctors) {
      expect(doc.specialty).toBe("Obstetrics & Gynecology")
    }
  })

  it("is case-insensitive", () => {
    const lower = getDoctorsForSpecialties(["cardiology"])
    const upper = getDoctorsForSpecialties(["CARDIOLOGY"])
    expect(lower.length).toBe(upper.length)
    expect(lower.length).toBeGreaterThan(0)
  })

  it("returns unique doctors when multiple specialties match same doctor", () => {
    const doctors = getDoctorsForSpecialties(["Cardiology", "Cardiac Surgery"])
    const ids = doctors.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("ENT specialty does not match Dental Surgery doctors", () => {
    const doctors = getDoctorsForSpecialties(["ENT"])
    expect(doctors.length).toBeGreaterThan(0)
    for (const doc of doctors) {
      expect(doc.specialty).toBe("ENT")
    }
  })
})
