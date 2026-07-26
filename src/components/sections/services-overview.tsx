import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { MotionSection } from "@/components/motion/motion-section"
import { Button } from "@/components/ui/button"
import { getFeaturedServices } from "@/lib/data/services"

const services = getFeaturedServices(6)

export function ServicesOverview() {
  return (
    <MotionSection className="section-pad bg-[#f7f7f7]">
      <div className="container-page">
        <div data-motion-copy className="mb-16 max-w-3xl">
          <span className="eyebrow">Our specialities</span>
          <h2 className="font-display display-lg mt-5 text-foreground">
            Comprehensive care, organized around clear patient needs.
          </h2>
          <p className="body-copy mt-5 text-lg">
            From primary care to advanced speciality treatments, all core services sit under one calm, easy-to-navigate system.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Link data-motion-item key={service.name} href={service.href} className="card-surface group block h-full p-8 transition-shadow">
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
                <service.icon className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-foreground">{service.name}</h3>
              <p className="body-copy mt-3 text-sm">{service.description}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Learn More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <div data-motion-copy className="mt-12">
          <Button size="lg" variant="secondary" asChild>
            <Link href="/services">
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </MotionSection>
  )
}
