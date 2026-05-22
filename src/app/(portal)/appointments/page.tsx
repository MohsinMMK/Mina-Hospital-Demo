import type { Metadata } from "next"
import { Calendar } from "lucide-react"

import { PortalPlaceholderPage } from "@/components/portal/portal-placeholder-page"

export const metadata: Metadata = {
  title: "Appointments",
  description: "View and manage your hospital appointments.",
}

export default function AppointmentsPage() {
  return (
    <PortalPlaceholderPage
      title="Appointments"
      description="View scheduled visits, appointment status, and care team details."
      icon={Calendar}
      actionHref="/appointments/new"
      actionLabel="Book Appointment"
    />
  )
}
