import { Metadata } from "next"

import { AdminSectionShell } from "../section-shell"

export const metadata: Metadata = {
  title: "Admin Appointments",
  description: "Review appointment requests and scheduled visits.",
}

export default function AdminAppointmentsPage() {
  return (
    <AdminSectionShell
      title="Appointments"
      description="Review public booking requests and authenticated appointment records."
      details={[
        "Dashboard reads appointment_requests for public booking intake.",
        "Authenticated portal appointments remain in appointments table.",
        "Future screen should reconcile requests into scheduled appointments server-side.",
      ]}
    />
  )
}
