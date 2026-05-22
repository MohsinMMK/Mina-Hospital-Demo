import { Metadata } from "next"

import { AdminSectionShell } from "../section-shell"

export const metadata: Metadata = {
  title: "Admin Patients",
  description: "Manage patient profiles.",
}

export default function AdminPatientsPage() {
  return (
    <AdminSectionShell
      title="Patients"
      description="Review patient profile records protected by admin RLS."
      details={[
        "Dashboard reads patient counts from patients table.",
        "Patient ownership remains patients.user_id -> auth.users.id.",
        "Future screen should avoid exposing clinical data beyond authorized admin need.",
      ]}
    />
  )
}
