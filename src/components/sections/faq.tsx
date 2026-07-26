"use client"

import Link from "next/link"

import { MotionSection } from "@/components/motion/motion-section"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

const faqs = [
  { question: "What are your hospital timings?", answer: "OPD timings are 8:00 AM to 9:00 PM. Emergency services and pharmacy are available 24/7, including holidays." },
  { question: "How can I book an appointment?", answer: "Book online, call 040 2353 1881, or visit either hospital branch. Online booking supports in-person and video consultations." },
  { question: "Do you accept health insurance?", answer: "Yes. We accept major insurance providers and have an insurance desk for cashless claim processing." },
  { question: "What specialities are available?", answer: "Cardiology, Orthopedics, Obstetrics & Gynecology, Pediatrics, General Medicine, General Surgery, Neurology, Nephrology, Gastroenterology, Pulmonology, ENT, Ophthalmology, Dermatology, and more." },
  { question: "Do you have emergency services?", answer: "Yes. Emergency teams are available 24/7 at Mehdipatnam and Attapur with doctors, nurses, and support staff." },
  { question: "How can I access medical records online?", answer: "Use Patient Portal after registration to view appointment history, test reports, prescriptions, and billing information." },
]

export function FAQ() {
  return (
    <MotionSection className="section-pad bg-[#f7f7f7]">
      <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div data-motion-copy className="lg:sticky lg:top-28">
          <span className="eyebrow">FAQ</span>
          <h2 className="font-display display-lg mt-5 text-foreground">
            Clear answers before your visit.
          </h2>
          <p className="body-copy mt-5 text-lg">
            Common questions about appointments, timings, insurance, and patient access.
          </p>
          <Button className="mt-8" asChild><Link href="/contact">Contact Us</Link></Button>
        </div>

        <div data-motion-item>
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="card-surface overflow-hidden px-6">
                <AccordionTrigger className="py-5 text-left font-semibold text-foreground hover:text-primary hover:no-underline">{faq.question}</AccordionTrigger>
                <AccordionContent className="body-copy pb-5">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </MotionSection>
  )
}
