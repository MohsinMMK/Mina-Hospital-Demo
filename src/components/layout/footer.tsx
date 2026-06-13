import Link from "next/link"
import { Phone, Mail, MapPin, Clock, Heart } from "lucide-react"

import { siteConfig } from "@/config/site"

const quickLinks = [
  { name: "About Us", href: "/about" },
  { name: "Our Services", href: "/services" },
  { name: "Find a Doctor", href: "/doctors" },
  { name: "Locations", href: "/locations" },
  { name: "Contact Us", href: "/contact" },
]

const services = [
  { name: "Cardiology", href: "/services/cardiology" },
  { name: "Orthopedics", href: "/services/orthopedics" },
  { name: "Obstetrics & Gynecology", href: "/services/obstetrics-gynecology" },
  { name: "Pediatrics", href: "/services/pediatrics" },
  { name: "General Medicine", href: "/services/general-medicine" },
  { name: "Emergency Care", href: "/emergency" },
]

const patientResources = [
  { name: "Book Appointment", href: "/book-appointment" },
  { name: "Patient Portal", href: "/login" },
  { name: "Insurance & Billing", href: "/billing" },
]

const social = [
  { name: "Facebook", href: siteConfig.social.facebook, label: "F" },
  { name: "Twitter", href: siteConfig.social.twitter, label: "X" },
  { name: "Instagram", href: siteConfig.social.instagram, label: "I" },
  { name: "LinkedIn", href: siteConfig.social.linkedin, label: "In" },
  { name: "YouTube", href: siteConfig.social.youtube, label: "Y" },
]

function FooterColumn({ title, links }: { title: string; links: { name: string; href: string }[] }) {
  return (
    <div>
      <h4 className="mb-4 text-sm font-semibold text-foreground">{title}</h4>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.name}>
            <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-white text-foreground">
      <div className="border-b border-border bg-[#0a0b0d] py-12 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="eyebrow bg-[#16181c] text-white">24/7 Emergency</p>
            <h2 className="mt-4 text-3xl font-normal tracking-tight md:text-4xl">Care when minutes matter.</h2>
          </div>
          <a
            href={`tel:${siteConfig.contact.emergencyPhone.replace(/\s/g, "")}`}
            className="inline-flex h-14 items-center gap-2 rounded-full bg-primary px-8 text-base font-semibold text-white transition-colors hover:bg-[#003ecc]"
          >
            <Phone className="h-5 w-5" />
            {siteConfig.contact.emergencyPhone}
          </a>
        </div>
      </div>

      <div className="container-page py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-white">M</div>
              <div>
                <h3 className="text-xl font-semibold text-primary">MINA Hospitals</h3>
                <p className="text-sm text-muted-foreground">Super & Multi Speciality</p>
              </div>
            </Link>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Affordable, high-quality healthcare across Hyderabad with specialist doctors, modern facilities, and round-the-clock emergency support.
            </p>
            <div className="mt-6 space-y-3 text-sm text-muted-foreground">
              <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-primary">
                <Phone className="h-4 w-4" /> {siteConfig.contact.phone}
              </a>
              <a href={`mailto:${siteConfig.contact.email}`} className="flex items-center gap-3 hover:text-primary">
                <Mail className="h-4 w-4" /> {siteConfig.contact.email}
              </a>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4" />
                <div>
                  <p>OPD: {siteConfig.workingHours.opd}</p>
                  <p>Emergency: {siteConfig.workingHours.emergency}</p>
                </div>
              </div>
            </div>
          </div>

          <FooterColumn title="Quick Links" links={quickLinks} />
          <FooterColumn title="Services" links={services} />
          <FooterColumn title="Patients" links={patientResources} />

          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Locations</h4>
            <div className="space-y-4">
              {siteConfig.locations.map((location) => (
                <a key={location.name} href={location.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="block rounded-3xl border border-border p-4 text-sm transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                  <span className="flex items-start gap-2 font-semibold text-foreground"><MapPin className="mt-0.5 h-4 w-4 text-primary" />{location.name}</span>
                  <span className="mt-2 block text-muted-foreground">{location.address}, {location.city}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-6 border-t border-border pt-8 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            {social.map((item) => (
              <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.name} className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-primary hover:text-white">
                <span className="text-sm font-semibold">{item.label}</span>
              </a>
            ))}
          </div>
          <div className="text-sm text-muted-foreground md:text-right">
            <p>&copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
            <p className="mt-1 flex items-center gap-1 md:justify-end">Made with <Heart className="h-3 w-3 text-primary" /> for better healthcare</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
