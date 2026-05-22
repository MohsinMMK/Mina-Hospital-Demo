import { describe, it, expect } from "vitest"
import {
  getPublicServices,
  getServiceCategories,
  getFeaturedServices,
} from "@/lib/data/services"

describe("getPublicServices", () => {
  it("returns non-empty array of services", () => {
    const services = getPublicServices()
    expect(Array.isArray(services)).toBe(true)
    expect(services.length).toBeGreaterThan(0)
  })

  it("each service has required fields", () => {
    const services = getPublicServices()
    for (const service of services) {
      expect(service).toHaveProperty("name")
      expect(service).toHaveProperty("category")
      expect(service).toHaveProperty("description")
      expect(service).toHaveProperty("href")
      expect(service).toHaveProperty("features")
      expect(service).toHaveProperty("icon")
      expect(service).toHaveProperty("color")
      expect(typeof service.name).toBe("string")
      expect(service.name.length).toBeGreaterThan(0)
      expect(Array.isArray(service.features)).toBe(true)
      expect(service.href.startsWith("/")).toBe(true)
    }
  })
})

describe("getServiceCategories", () => {
  it("returns sorted unique categories", () => {
    const services = getPublicServices()
    const categories = getServiceCategories(services)
    expect(Array.isArray(categories)).toBe(true)
    expect(categories.length).toBeGreaterThan(0)

    // All unique
    expect(new Set(categories).size).toBe(categories.length)

    // Sorted
    const sorted = [...categories].sort()
    expect(categories).toEqual(sorted)

    // Every category maps to at least one service
    for (const cat of categories) {
      expect(services.some((s) => s.category === cat)).toBe(true)
    }
  })

  it("defaults to publicServices when no argument provided", () => {
    const categories = getServiceCategories()
    expect(categories.length).toBeGreaterThan(0)
  })
})

describe("getFeaturedServices", () => {
  it("returns up to limit services", () => {
    const limit = 4
    const featured = getFeaturedServices(limit)
    expect(featured.length).toBeLessThanOrEqual(limit)
    expect(featured.length).toBeGreaterThan(0)
  })

  it("default limit is 8", () => {
    const featured = getFeaturedServices()
    expect(featured.length).toBeLessThanOrEqual(8)
  })

  it("returns services in stable order", () => {
    const all = getPublicServices()
    const featured = getFeaturedServices(3)
    // All returned services must exist in the full list
    const allNames = new Set(all.map((s) => s.name))
    for (const f of featured) {
      expect(allNames.has(f.name)).toBe(true)
    }
    // No duplicates
    const featuredNames = featured.map((s) => s.name)
    expect(new Set(featuredNames).size).toBe(featuredNames.length)
  })
})
