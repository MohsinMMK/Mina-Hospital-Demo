"use client"

import { useRef, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP)

const productRoutePattern = /^\/(admin|appointments|billing|book-appointment|dashboard|emergency|login|medical-records|messages|profile|register)(\/|$)/

export function RouteMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useGSAP(
    () => {
      const container = scope.current
      const target = container?.querySelector<HTMLElement>("[data-motion-content]")
        ?? (container?.firstElementChild as HTMLElement | null)

      if (!target || target.hasAttribute("data-motion-skip-route")) return

      const isProductRoute = productRoutePattern.test(pathname)
      const media = gsap.matchMedia()

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          target,
          { autoAlpha: 0.88, y: isProductRoute ? 8 : 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: isProductRoute ? 0.28 : 0.42,
            ease: "power4.out",
            clearProps: "opacity,visibility,transform",
          },
        )
      })

      return () => media.revert()
    },
    { scope, dependencies: [pathname], revertOnUpdate: true },
  )

  return <div ref={scope} className="contents">{children}</div>
}
