import Link from "next/link"
import { Calendar, Phone, MessageCircle } from "lucide-react"

import { MotionSection } from "@/components/motion/motion-section"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"

export function CTAAppointment() {
  return (
    <MotionSection motion="cta" className="section-pad relative overflow-hidden bg-[#0a0b0d] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(0,82,255,0.24),transparent_28%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.08),transparent_24%)]" />
      <div className="container-page relative text-center">
        <span data-motion-copy className="eyebrow bg-[#16181c] text-white">Get started today</span>
        <h2 data-motion-copy className="font-display display-md mx-auto mt-5 max-w-3xl text-white">
          Ready for calmer, better coordinated healthcare?
        </h2>
        <p data-motion-copy className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#a8acb3]">
          Book an appointment and connect with specialists across MINA Hospitals.
        </p>
        <div data-motion-item className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="xl" asChild><Link href="/book-appointment"><Calendar className="h-5 w-5" />Book Appointment</Link></Button>
          <Button size="xl" variant="outlineOnDark" asChild><a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}><Phone className="h-5 w-5" />Call {siteConfig.contact.phone}</a></Button>
          <Button size="xl" variant="outlineOnDark" asChild><a href={`https://wa.me/${siteConfig.contact.whatsapp?.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-5 w-5" />WhatsApp Us</a></Button>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-[#a8acb3]">
          {["24/7 Emergency", "NABH Accredited", "Insurance Accepted", "Video Consultation"].map((item) => (
            <span data-motion-item key={item} className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-primary" />{item}</span>
          ))}
        </div>
      </div>
    </MotionSection>
  )
}
