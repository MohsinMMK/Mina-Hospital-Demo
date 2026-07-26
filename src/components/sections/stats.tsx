"use client"

import { useRef } from "react"
import { Users, Award, Stethoscope, Building2, Bed, Clock } from "lucide-react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const stats = [
  { icon: Users, value: 100000, suffix: "+", label: "Patients Served", description: "Families supported" },
  { icon: Stethoscope, value: 50, suffix: "+", label: "Specialist Doctors", description: "Senior clinicians" },
  { icon: Building2, value: 20, suffix: "+", label: "Departments", description: "Integrated care" },
  { icon: Award, value: 15, suffix: "+", label: "Years Experience", description: "Trusted practice" },
  { icon: Bed, value: 150, suffix: "+", label: "Hospital Beds", description: "Modern facilities" },
  { icon: Clock, value: 24, suffix: "/7", label: "Emergency Care", description: "Always available" },
]

const numberFormatter = new Intl.NumberFormat("en-IN")

export function Stats() {
  const section = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const copy = gsap.utils.toArray<HTMLElement>("[data-stats-copy]", section.current)
        const cards = gsap.utils.toArray<HTMLElement>("[data-stats-card]", section.current)
        const counters = gsap.utils.toArray<HTMLElement>("[data-counter]", section.current)
        const restoreCounters = () => {
          counters.forEach((counter) => {
            const target = Number(counter.dataset.counter)
            const suffix = counter.dataset.suffix ?? ""
            counter.textContent = `${numberFormatter.format(target)}${suffix}`
          })
        }
        const timeline = gsap.timeline({
          defaults: { ease: "power4.out" },
          scrollTrigger: {
            trigger: section.current,
            start: "top 90%",
            once: true,
          },
        })

        timeline
          .from(copy, { y: 16, duration: 0.62, stagger: 0.08, immediateRender: false })
          .from(cards, { y: 18, duration: 0.58, stagger: 0.055, immediateRender: false }, "-=0.28")

        counters.forEach((counter) => {
          const target = Number(counter.dataset.counter)
          const suffix = counter.dataset.suffix ?? ""
          const value = { current: 0 }

          timeline.to(
            value,
            {
              current: target,
              duration: 1.15,
              ease: "power3.out",
              onStart: () => {
                counter.textContent = `0${suffix}`
              },
              onUpdate: () => {
                counter.textContent = `${numberFormatter.format(Math.round(value.current))}${suffix}`
              },
              onComplete: () => {
                counter.textContent = `${numberFormatter.format(target)}${suffix}`
              },
            },
            0.32,
          )
        })

        return () => {
          timeline.kill()
          restoreCounters()
        }
      })

      return () => media.revert()
    },
    { scope: section },
  )

  return (
    <section ref={section} className="section-pad bg-white">
      <div className="container-page">
        <div className="mb-16 max-w-3xl">
          <span data-stats-copy className="eyebrow">Our numbers</span>
          <h2 data-stats-copy className="font-display display-lg mt-5 text-foreground">
            Measured trust, delivered quietly.
          </h2>
          <p data-stats-copy className="body-copy mt-5 text-lg">
            Clear markers of experience without noisy claims or decorative overload.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => (
            <div data-stats-card key={stat.label} className="card-surface p-8">
              <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <stat.icon className="h-6 w-6" />
              </div>
              <span
                data-counter={stat.value}
                data-suffix={stat.suffix}
                aria-label={`${numberFormatter.format(stat.value)}${stat.suffix} ${stat.label}`}
                className="font-number text-3xl font-medium tracking-tight text-foreground md:text-4xl"
              >
                {numberFormatter.format(stat.value)}{stat.suffix}
              </span>
              <p className="mt-3 font-semibold text-foreground">{stat.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
