"use client"

import { useRef, type ComponentPropsWithoutRef } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(useGSAP, ScrollTrigger)

type MotionVariant = "hero" | "reveal" | "cta"

interface MotionSectionProps extends ComponentPropsWithoutRef<"section"> {
  motion?: MotionVariant
}

export function MotionSection({ children, motion = "reveal", ...props }: MotionSectionProps) {
  const section = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        {
          animate: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px) and (pointer: fine)",
        },
        (context) => {
          const { animate, desktop } = context.conditions as {
            animate: boolean
            desktop: boolean
          }

          if (!animate) return

          const copy = gsap.utils.toArray<HTMLElement>("[data-motion-copy]", section.current)
          const items = gsap.utils.toArray<HTMLElement>("[data-motion-item]", section.current)
          const backdrop = section.current?.querySelector<HTMLElement>("[data-motion-backdrop]")

          if (motion === "hero") {
            const timeline = gsap.timeline({ defaults: { ease: "power4.out" } })

            if (backdrop) {
              timeline.from(backdrop, { autoAlpha: 0, scale: 1.04, duration: 1.1 }, 0)
            }

            timeline
              .from(copy, { y: 20, duration: 0.72, stagger: 0.075 }, 0.08)
              .from(items, { autoAlpha: 0, y: 24, duration: 0.68, stagger: 0.07 }, 0.24)

            if (desktop) {
              const parallax = section.current?.querySelector<HTMLElement>("[data-motion-parallax]")
              if (parallax) {
                gsap.to(parallax, {
                  y: -18,
                  ease: "none",
                  scrollTrigger: {
                    trigger: section.current,
                    start: "top top",
                    end: "bottom top",
                    scrub: 0.8,
                  },
                })
              }
            }

            return
          }

          const trigger = section.current
          const timeline = gsap.timeline({
            defaults: { ease: "power4.out" },
            scrollTrigger: {
              trigger,
              start: "top 90%",
              once: true,
            },
          })

          timeline.from(copy, {
            y: motion === "cta" ? 12 : 16,
            duration: 0.62,
            stagger: 0.08,
            immediateRender: false,
          })

          if (items.length > 0) {
            timeline.from(
              items,
              {
                y: 18,
                duration: 0.58,
                stagger: Math.min(0.07, 0.35 / items.length),
                immediateRender: false,
              },
              "-=0.3",
            )
          }
        },
      )

      return () => media.revert()
    },
    { scope: section, dependencies: [motion], revertOnUpdate: true },
  )

  return (
    <section ref={section} data-motion-section={motion} {...props}>
      {children}
    </section>
  )
}
