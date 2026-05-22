import type { Metadata } from "next"
import { CalendarPlus } from "lucide-react"

import { PortalPlaceholderPage } from "@/components/portal/portal-placeholder-page"

export const metadata: Metadata = {
  title: "Book Appointment",
  description: "Start a new appointment request from the patient portal.",
}

export default function NewAppointmentPage() {
  return (
    <PortalPlaceholderPage
      title="Book Appointment"
      description="Portal appointment booking will connect authenticated patients to appointment requests."
      icon={CalendarPlus}
      actionHref="/book-appointment"
      actionLabel="Use Public Booking Form"
    />
  )
}
