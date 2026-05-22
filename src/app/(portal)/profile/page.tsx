import type { Metadata } from "next"
import { User } from "lucide-react"

import { PortalPlaceholderPage } from "@/components/portal/portal-placeholder-page"

export const metadata: Metadata = {
  title: "Profile",
  description: "View patient profile details.",
}

export default function ProfilePage() {
  return (
    <PortalPlaceholderPage
      title="Profile"
      description="Review patient demographics, contact details, and emergency contact information."
      icon={User}
    />
  )
}
