import { Metadata } from "next"
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { siteConfig } from "@/config/site"

import { ContactForm } from "./contact-form"

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Get in touch with ${siteConfig.shortName}. Find our contact information, locations, and reach out for any healthcare inquiries.`,
}

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-foreground">
        <div className="container-page">
          <div className="max-w-3xl">
            <span className="text-white/70 font-semibold text-sm uppercase tracking-wider">
              Contact Us
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-normal text-white mt-3 mb-6">
              We&apos;re Here to Help
            </h1>
            <p className="text-white/70 text-lg">
              Have questions about our services or need assistance? Our team is ready
              to help you. Reach out to us through any of the channels below.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info & Form */}
      <section className="py-20">
        <div className="container-page">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-secondary rounded-3xl flex items-center justify-center shrink-0">
                      <Phone className="h-6 w-6 text-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Phone</h3>
                      <a
                        href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        {siteConfig.contact.phone}
                      </a>
                      <p className="text-sm text-muted-foreground mt-1">
                        Mon-Sat: 8AM - 9PM
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-secondary rounded-3xl flex items-center justify-center shrink-0">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary mb-1">Emergency</h3>
                      <a
                        href={`tel:${siteConfig.contact.emergencyPhone.replace(/\s/g, "")}`}
                        className="text-muted-foreground hover:text-primary transition-colors font-medium"
                      >
                        {siteConfig.contact.emergencyPhone}
                      </a>
                      <p className="text-sm text-muted-foreground mt-1">
                        Available 24/7
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-secondary rounded-3xl flex items-center justify-center shrink-0">
                      <Mail className="h-6 w-6 text-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Email</h3>
                      <a
                        href={`mailto:${siteConfig.contact.email}`}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        {siteConfig.contact.email}
                      </a>
                      <p className="text-sm text-muted-foreground mt-1">
                        We reply within 24 hours
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-50 rounded-3xl flex items-center justify-center shrink-0">
                      <MessageCircle className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary mb-1">WhatsApp</h3>
                      <a
                        href={`https://wa.me/${siteConfig.contact.whatsapp?.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        Chat with us
                      </a>
                      <p className="text-sm text-muted-foreground mt-1">
                        Quick responses
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-secondary rounded-3xl flex items-center justify-center shrink-0">
                      <Clock className="h-6 w-6 text-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Working Hours</h3>
                      <p className="text-muted-foreground">OPD: {siteConfig.workingHours.opd}</p>
                      <p className="text-muted-foreground">Emergency: {siteConfig.workingHours.emergency}</p>
                      <p className="text-muted-foreground">Pharmacy: {siteConfig.workingHours.pharmacy}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-8">
                  <h2 className="font-display text-2xl font-normal text-foreground mb-2">
                    Send Us a Message
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Fill out the form below and we&apos;ll get back to you as soon as possible.
                  </p>

                  <ContactForm />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Locations */}
      <section className="py-20 bg-muted">
        <div className="container-page">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="eyebrow">
              Our Locations
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-normal text-foreground mt-3 mb-4">
              Visit Us
            </h2>
            <p className="text-muted-foreground text-lg">
              We have two convenient locations in Hyderabad to serve you better.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {siteConfig.locations.map((location) => (
              <Card key={location.name} className="overflow-hidden">
                <div className="aspect-video bg-secondary relative">
                  <iframe
                    src={`https://www.google.com/maps?q=${location.coordinates.lat},${location.coordinates.lng}&z=15&output=embed`}
                    className="w-full h-full border-0"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Map of ${location.name}`}
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-xl text-foreground mb-3">
                    {location.name}
                  </h3>
                  <div className="space-y-2 text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span>
                        {location.address}, {location.city}, {location.state} - {location.pincode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-5 w-5 text-primary shrink-0" />
                      <a
                        href={`tel:${location.phone.replace(/\s/g, "")}`}
                        className="hover:text-foreground"
                      >
                        {location.phone}
                      </a>
                    </div>
                  </div>
                  <Button className="w-full mt-4" variant="outline" asChild>
                    <a
                      href={location.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Get Directions
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
