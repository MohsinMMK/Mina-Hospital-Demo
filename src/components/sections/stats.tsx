"use client"

import { useEffect, useState, useRef } from "react"
import { Users, Award, Stethoscope, Building2, Bed, Clock } from "lucide-react"
import { motion, useInView } from "framer-motion"

const stats = [
  { icon: Users, value: 100000, suffix: "+", label: "Patients Served", description: "Families supported" },
  { icon: Stethoscope, value: 50, suffix: "+", label: "Specialist Doctors", description: "Senior clinicians" },
  { icon: Building2, value: 20, suffix: "+", label: "Departments", description: "Integrated care" },
  { icon: Award, value: 15, suffix: "+", label: "Years Experience", description: "Trusted practice" },
  { icon: Bed, value: 150, suffix: "+", label: "Hospital Beds", description: "Modern facilities" },
  { icon: Clock, value: 24, suffix: "/7", label: "Emergency Care", description: "Always available" },
]

function AnimatedCounter({ value, suffix, inView }: { value: number; suffix: string; inView: boolean }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    const steps = 60
    const stepValue = value / steps
    let currentStep = 0
    const timer = setInterval(() => {
      currentStep++
      setCount(Math.min(Math.floor(stepValue * currentStep), value))
      if (currentStep >= steps) clearInterval(timer)
    }, 28)
    return () => clearInterval(timer)
  }, [value, inView])

  return <span className="font-number text-3xl font-medium tracking-tight text-foreground md:text-4xl">{count.toLocaleString()}{suffix}</span>
}

export function Stats() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section ref={ref} className="section-pad bg-white">
      <div className="container-page">
        <div className="mb-16 max-w-3xl">
          <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="eyebrow">Our numbers</motion.span>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="font-display display-lg mt-5 text-foreground">
            Measured trust, delivered quietly.
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="body-copy mt-5 text-lg">
            Clear markers of experience without noisy claims or decorative overload.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat, index) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }} className="card-surface p-8">
              <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <stat.icon className="h-6 w-6" />
              </div>
              <AnimatedCounter value={stat.value} suffix={stat.suffix} inView={isInView} />
              <p className="mt-3 font-semibold text-foreground">{stat.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
