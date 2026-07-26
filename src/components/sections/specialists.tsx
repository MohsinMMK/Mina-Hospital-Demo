import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { MotionSection } from "@/components/motion/motion-section"
import { Button } from "@/components/ui/button"
import { DoctorCard } from "@/components/shared/doctor-card"
import { getFeaturedDoctors } from "@/lib/data/doctors"

const doctors = getFeaturedDoctors(6)

export function Specialists() {
  return (
    <MotionSection className="section-pad bg-[#f7f7f7]">
      <div className="container-page">
        <div data-motion-copy className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <span className="eyebrow">Our team</span>
            <h2 className="font-display display-lg mt-5 text-foreground">
              Specialist doctors, presented with clarity.
            </h2>
            <p className="body-copy mt-5 text-lg">
              Experienced clinicians across core departments, with availability visible at a glance.
            </p>
          </div>
          <Button variant="secondary" asChild>
            <Link href="/doctors">View All Doctors <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <div data-motion-item key={doctor.id}>
              <DoctorCard doctor={doctor} />
            </div>
          ))}
        </div>
      </div>
    </MotionSection>
  )
}
