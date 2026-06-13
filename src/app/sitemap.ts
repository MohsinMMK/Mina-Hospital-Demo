import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { getPublicServices } from "@/lib/data/services"

const staticRoutes = [
  "",
  "/about",
  "/services",
  "/doctors",
  "/book-appointment",
  "/contact",
  "/emergency",
  "/locations",
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const serviceRoutes = getPublicServices().map((service) => ({
    url: `${siteConfig.url}${service.href}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteConfig.url}${route}`,
      lastModified: now,
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : route === "/book-appointment" ? 0.9 : 0.8,
    })),
    ...serviceRoutes,
  ]
}
