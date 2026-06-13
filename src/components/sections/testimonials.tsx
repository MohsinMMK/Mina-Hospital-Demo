"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

const testimonials = [
  { id: 1, name: "Srinivas Rao", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "The care I received at MINA Hospital was exceptional. Dr. Rajesh and his team were professional and compassionate. Facilities are world-class and staff made me feel comfortable throughout my treatment.", treatment: "Cardiac Care" },
  { id: 2, name: "Lakshmi Devi", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "I had my delivery at MINA Hospital and it was a wonderful experience. The maternity ward is clean, modern, and nurses are caring.", treatment: "Maternity Care" },
  { id: 3, name: "Mohammed Imran", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "After knee replacement surgery, I was back on my feet much sooner than expected. Orthopedics and physiotherapy teams helped me recover quickly.", treatment: "Orthopedic Surgery" },
  { id: 4, name: "Padma Reddy", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80", rating: 5, text: "Emergency care at MINA Hospital saved my father's life. Response time was incredible and doctors worked tirelessly.", treatment: "Emergency Care" },
]

export function Testimonials() {
  const [current, setCurrent] = useState(0)
  const next = () => setCurrent((prev) => (prev + 1) % testimonials.length)
  const prev = () => setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length)

  return (
    <section className="section-pad bg-white">
      <div className="container-page">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="eyebrow">Testimonials</motion.span>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="font-display display-lg mt-5 text-foreground">
            Patient stories with quiet confidence.
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="body-copy mt-5 text-lg">
            Real experiences from people who trusted MINA with important moments of care.
          </motion.p>
        </div>

        <div className="relative mx-auto max-w-4xl">
          <AnimatePresence mode="wait">
            <motion.div key={current} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.25 }} className="card-surface p-8 md:p-12">
              <Quote className="mb-8 h-12 w-12 text-primary/20" />
              <p className="text-xl leading-9 text-foreground md:text-2xl">&ldquo;{testimonials[current].text}&rdquo;</p>
              <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 overflow-hidden rounded-full bg-secondary">
                    <Image src={testimonials[current].image} alt={testimonials[current].name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{testimonials[current].name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonials[current].treatment}</p>
                    <div className="mt-1 flex items-center gap-1">
                      {[...Array(testimonials[current].rating)].map((_, i) => <Star key={i} className="h-4 w-4 fill-primary text-primary" />)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={prev} aria-label="Previous testimonial" className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-primary hover:text-white"><ChevronLeft className="h-5 w-5" /></button>
                  <button onClick={next} aria-label="Next testimonial" className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-[#003ecc]"><ChevronRight className="h-5 w-5" /></button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex justify-center gap-2">
            {testimonials.map((_, index) => (
              <button key={index} onClick={() => setCurrent(index)} className={`h-2.5 rounded-full transition-all ${index === current ? "w-8 bg-primary" : "w-2.5 bg-secondary"}`} aria-label={`Go to testimonial ${index + 1}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
