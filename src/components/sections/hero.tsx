import Link from "next/link"
import { Phone, Calendar, Clock, Shield, Activity, Users, HeartPulse } from "lucide-react"

import { MotionSection } from "@/components/motion/motion-section"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"

const trustIndicators = [
  { icon: Shield, label: "Accredited care", value: "NABH" },
  { icon: Clock, label: "Emergency support", value: "24/7" },
  { icon: Users, label: "Patients served", value: "100,000+" },
]

const dashboardRows = [
  { label: "Emergency", value: "Immediate", tone: "text-primary" },
  { label: "OPD", value: "8 AM – 9 PM", tone: "text-white" },
  { label: "Doctors", value: "50+", tone: "text-white" },
]

export function Hero() {
  return (
    <MotionSection motion="hero" className="relative overflow-hidden bg-[#0a0b0d] text-white">
      <div data-motion-backdrop className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(0,82,255,0.22),transparent_30%),radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.08),transparent_28%)]" />
      <div className="container-page relative grid min-h-[calc(100vh-104px)] items-center gap-12 py-24 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span data-motion-copy className="eyebrow bg-[#16181c] text-white">
            <span className="h-2 w-2 rounded-full bg-primary" /> 24/7 hospital care
          </span>
          <h1 data-motion-copy className="font-display display-mega mt-8 max-w-4xl text-white">
            MINA specialist healthcare for Hyderabad families.
          </h1>
          <p data-motion-copy className="mt-6 max-w-2xl text-lg leading-8 text-[#a8acb3]">
            MINA Super & Multi Speciality Hospitals combines senior doctors, modern diagnostics, and compassionate care across Mehdipatnam and Attapur.
          </p>
          <div data-motion-copy className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button size="xl" asChild>
              <Link href="/book-appointment">
                <Calendar className="h-5 w-5" />
                Book Appointment
              </Link>
            </Button>
            <Button size="xl" variant="outlineOnDark" asChild>
              <a href={`tel:${siteConfig.contact.emergencyPhone.replace(/\s/g, "")}`}>
                <Phone className="h-5 w-5" />
                Call Emergency
              </a>
            </Button>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {trustIndicators.map((item) => (
              <div data-motion-item key={item.label} className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                <item.icon className="mb-4 h-5 w-5 text-primary" />
                <p className="font-number text-xl font-medium text-white">{item.value}</p>
                <p className="mt-1 text-sm text-[#a8acb3]">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div data-motion-parallax className="relative hidden min-h-[560px] lg:block">
          <div data-motion-item className="dark-card absolute right-8 top-8 w-[430px] p-8 shadow-2xl">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm text-[#a8acb3]">MINA care dashboard</p>
                <h2 className="mt-2 text-3xl font-normal tracking-tight">Today&apos;s capacity</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                <HeartPulse className="h-6 w-6" />
              </div>
            </div>
            <div className="space-y-3">
              {dashboardRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between rounded-2xl bg-[#0a0b0d] p-4">
                  <span className="text-sm text-[#a8acb3]">{row.label}</span>
                  <span className={`font-number text-base font-medium ${row.tone}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div data-motion-item className="dark-card absolute bottom-14 left-0 w-[330px] -rotate-3 p-6 shadow-2xl">
            <p className="text-sm text-[#a8acb3]">Next appointment</p>
            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
                <Activity className="h-7 w-7" />
              </div>
              <div>
                <p className="font-semibold">Cardiology consult</p>
                <p className="text-sm text-[#a8acb3]">10:30 AM · Mehdipatnam</p>
              </div>
            </div>
          </div>

          <div data-motion-item className="dark-card absolute bottom-0 right-0 w-[280px] rotate-2 p-6 shadow-2xl">
            <p className="text-sm text-[#a8acb3]">Patient satisfaction</p>
            <p className="font-number mt-4 text-5xl font-medium text-white">4.9</p>
            <p className="mt-2 text-sm text-[#a8acb3]">Across specialist visits</p>
          </div>
        </div>
      </div>
    </MotionSection>
  )
}
