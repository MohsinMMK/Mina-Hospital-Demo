import { notFound } from "next/navigation"
import Link from "next/link"
import { 
  ArrowLeft, 
  Calendar, 
  CheckCircle2, 
  Stethoscope,
  Phone,
  ArrowRight,
} from "lucide-react"
import type { Metadata } from "next"

import { Button } from "@/components/ui/button"
import { DoctorCard } from "@/components/shared/doctor-card"
import { getSpecialtyBySlug, getAllSpecialtySlugs } from "@/lib/data/specialties"
import { siteConfig } from "@/config/site"
import { getDoctorsForSpecialties } from "@/lib/data/doctors"


// Generate static params for all specialty pages
export async function generateStaticParams() {
  return getAllSpecialtySlugs().map((slug) => ({ slug }))
}

// Generate metadata for SEO
export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}): Promise<Metadata> {
  const { slug } = await params
  const specialty = getSpecialtyBySlug(slug)
  
  if (!specialty) {
    return { title: "Specialty Not Found" }
  }

  return {
    title: `${specialty.name} Department | MINA Hospitals`,
    description: specialty.fullDescription.slice(0, 160),
    openGraph: {
      title: `${specialty.name} - MINA Super & Multi Speciality Hospitals`,
      description: specialty.shortDescription,
    },
  }
}

export default async function SpecialtyPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params
  const specialty = getSpecialtyBySlug(slug)

  if (!specialty) {
    notFound()
  }

  const specialtyDoctors = getDoctorsForSpecialties(specialty.doctorSpecialties)

  const IconComponent = specialty.icon

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-foreground">
        <div className="container-page">
          {/* Back Button */}
          <Link 
            href="/services"
            className="inline-flex items-center text-white/70 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Services
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <IconComponent className="h-10 w-10" aria-hidden="true" />
            </div>
            <div>
              <span className="text-white/70 font-semibold text-sm uppercase tracking-wider">
                Department
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-normal text-white mt-2 mb-4">
                {specialty.name}
              </h1>
              <p className="text-white/70 text-lg max-w-2xl">
                {specialty.shortDescription}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16">
        <div className="container-page">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Description */}
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-normal text-foreground mb-6">
                About Our {specialty.name} Department
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {specialty.fullDescription}
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild>
                  <Link href={`/book-appointment?specialty=${encodeURIComponent(specialty.doctorSpecialties[0] || specialty.name)}`}>
                    <Calendar className="h-4 w-4 mr-2" />
                    Book Appointment
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}>
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </a>
                </Button>
              </div>
            </div>

            {/* Key Features */}
            <div className="bg-muted rounded-2xl p-8">
              <h3 className="font-semibold text-xl text-foreground mb-6">
                Key Features
              </h3>
              <ul className="space-y-4">
                {specialty.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Doctors Section */}
      {specialtyDoctors.length > 0 && (
        <section className="py-16 bg-muted">
          <div className="container-page">
            <div className="text-center mb-12">
              <h2 className="font-display text-2xl md:text-3xl font-normal text-foreground mb-4">
                Our {specialty.name} Specialists
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Meet our experienced team of specialists dedicated to providing the best care in {specialty.name.toLowerCase()}.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {specialtyDoctors.slice(0, 12).map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>

            {specialtyDoctors.length > 12 && (
              <div className="text-center mt-8">
                <Button variant="outline" size="lg" asChild>
                  <Link href={`/doctors?specialty=${encodeURIComponent(specialty.doctorSpecialties[0])}`}>
                    View All {specialty.name} Doctors
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Procedures Section */}
      <section className="py-16">
        <div className="container-page">
          <h2 className="font-display text-2xl md:text-3xl font-normal text-foreground mb-8 text-center">
            Services & Procedures
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {specialty.procedures.map((procedure, index) => (
              <div 
                key={index}
                className="rounded-xl border bg-card p-4 transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Stethoscope className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-medium text-foreground">{procedure}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* No Doctors Message for Diagnostic Departments */}
      {specialtyDoctors.length === 0 && (
        <section className="py-16">
          <div className="container-page text-center">
            <div className="max-w-xl mx-auto">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <IconComponent className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-normal text-foreground mb-4">
                {specialty.name} Services
              </h2>
              <p className="text-muted-foreground mb-8">
                Our {specialty.name.toLowerCase()} services are available through our central facilities. 
                For more information or to schedule a service, please contact us or book an appointment.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/book-appointment">Book Appointment</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-foreground">
        <div className="container-page text-center">
          <h2 className="font-display text-3xl md:text-4xl font-normal text-white mb-6">
            Ready to Get Expert {specialty.name} Care?
          </h2>
          <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
            Book an appointment with our specialists today and take the first step towards better health.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" variant="secondary" asChild>
              <Link href={`/book-appointment?specialty=${encodeURIComponent(specialty.doctorSpecialties[0] || specialty.name)}`}>
                <Calendar className="h-4 w-4 mr-2" />
                Book Appointment
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10" asChild>
              <a href={`tel:${siteConfig.contact.emergencyPhone.replace(/\s/g, "")}`}>
                <Phone className="h-4 w-4 mr-2" />
                Emergency: {siteConfig.contact.emergencyPhone}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
