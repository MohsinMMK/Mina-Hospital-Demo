"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"

import { MotionSection } from "@/components/motion/motion-section"

gsap.registerPlugin(useGSAP)

const testimonials = [
  { id: 1, name: "Srinivas Rao", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "The care I received at MINA Hospital was exceptional. Dr. Rajesh and his team were professional and compassionate. Facilities are world-class and staff made me feel comfortable throughout my treatment.", treatment: "Cardiac Care" },
  { id: 2, name: "Lakshmi Devi", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "I had my delivery at MINA Hospital and it was a wonderful experience. The maternity ward is clean, modern, and nurses are caring.", treatment: "Maternity Care" },
  { id: 3, name: "Mohammed Imran", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "After knee replacement surgery, I was back on my feet much sooner than expected. Orthopedics and physiotherapy teams helped me recover quickly.", treatment: "Orthopedic Surgery" },
  { id: 4, name: "Padma Reddy", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "Emergency care at MINA Hospital saved my father's life. Response time was incredible and doctors worked tirelessly.", treatment: "Emergency Care" },
]

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function Testimonials() {
  const [current, setCurrent] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  const direction = useRef(1)
  const transition = useRef<gsap.core.Tween | null>(null)

  useGSAP(
    () => {
      if (!card.current || prefersReducedMotion()) return

      gsap.fromTo(
        card.current,
        { autoAlpha: 0, x: direction.current * 32 },
        { autoAlpha: 1, x: 0, duration: 0.34, ease: "power4.out", clearProps: "opacity,visibility,transform" },
      )
    },
    { scope: card, dependencies: [current], revertOnUpdate: true },
  )

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const stopActiveMotion = () => {
      if (!media.matches) return

      transition.current?.kill()
      transition.current = null
      if (card.current) {
        gsap.set(card.current, { clearProps: "opacity,visibility,transform" })
      }
    }

    media.addEventListener("change", stopActiveMotion)
    return () => {
      media.removeEventListener("change", stopActiveMotion)
      transition.current?.kill()
    }
  }, [])

  const showTestimonial = (index: number, nextDirection: number) => {
    if (index === current) return

    direction.current = nextDirection
    transition.current?.kill()

    if (!card.current || prefersReducedMotion()) {
      setCurrent(index)
      return
    }

    transition.current = gsap.to(card.current, {
      autoAlpha: 0,
      x: nextDirection * -24,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => setCurrent(index),
    })
  }

  const next = () => showTestimonial((current + 1) % testimonials.length, 1)
  const previous = () => showTestimonial((current - 1 + testimonials.length) % testimonials.length, -1)
  const testimonial = testimonials[current]

  return (
    <MotionSection className="section-pad bg-white">
      <div className="container-page">
        <div data-motion-copy className="mx-auto mb-16 max-w-3xl text-center">
          <span className="eyebrow">Testimonials</span>
          <h2 className="font-display display-lg mt-5 text-foreground">
            Patient stories with quiet confidence.
          </h2>
          <p className="body-copy mt-5 text-lg">
            Real experiences from people who trusted MINA with important moments of care.
          </p>
        </div>

        <div data-motion-item className="relative mx-auto max-w-4xl">
          <div ref={card} className="card-surface p-8 md:p-12">
            <Quote className="mb-8 h-12 w-12 text-primary/20" />
            <p className="text-xl leading-9 text-foreground md:text-2xl">&ldquo;{testimonial.text}&rdquo;</p>
            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 overflow-hidden rounded-full bg-secondary">
                  <Image src={testimonial.image} alt={testimonial.name} fill sizes="64px" className="object-cover" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.treatment}</p>
                  <div className="mt-1 flex items-center gap-1" aria-label={`${testimonial.rating} out of 5 stars`}>
                    {Array.from({ length: testimonial.rating }, (_, index) => (
                      <Star key={index} className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={previous} aria-label="Previous testimonial" className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-primary hover:text-white"><ChevronLeft className="h-5 w-5" /></button>
                <button onClick={next} aria-label="Next testimonial" className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-[#003ecc]"><ChevronRight className="h-5 w-5" /></button>
              </div>
            </div>
          </div>
          <div className="mt-8 flex justify-center gap-2">
            {testimonials.map((item, index) => (
              <button
                key={item.id}
                onClick={() => showTestimonial(index, index > current ? 1 : -1)}
                className={`h-2.5 rounded-full transition-all ${index === current ? "w-8 bg-primary" : "w-2.5 bg-secondary"}`}
                aria-label={`Go to testimonial ${index + 1}`}
                aria-current={index === current ? "true" : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </MotionSection>
  )
}
