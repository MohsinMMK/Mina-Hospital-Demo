import { Metadata } from "next"

import { AdminSectionShell } from "../section-shell"

export const metadata: Metadata = {
  title: "Admin Doctors",
  description: "Manage MINA Hospital doctor records.",
}

export default function AdminDoctorsPage() {
  return (
    <AdminSectionShell
      title="Doctors"
      description="Manage doctor directory records and active status."
      details={[
        "Dashboard already reads active doctors from Supabase.",
        "Future screen should edit doctors table rows under admin RLS policies.",
        "Department relationship uses doctors.department_id -> departments.id.",
      ]}
    />
  )
}
