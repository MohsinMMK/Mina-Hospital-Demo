import { Metadata } from "next"

import { AdminSectionShell } from "../section-shell"

export const metadata: Metadata = {
  title: "Admin Settings",
  description: "Manage admin access and hospital settings.",
}

export default function AdminSettingsPage() {
  return (
    <AdminSectionShell
      title="Settings"
      description="Review admin authorization and operational settings."
      details={[
        "Admin authorization source is admin_users.user_id, not admin_users.id.",
        "Only super_admin/admin roles can enter admin area.",
        "Future screen should keep admin user management super-admin-only.",
      ]}
    />
  )
}
