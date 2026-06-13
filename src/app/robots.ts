import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/appointments", "/medical-records", "/billing", "/messages", "/profile", "/api"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
