import type { Metadata } from "next"
import { FileText } from "lucide-react"

import { PortalPlaceholderPage } from "@/components/portal/portal-placeholder-page"

export const metadata: Metadata = {
  title: "Medical Records",
  description: "Access your medical records and reports.",
}

export default function MedicalRecordsPage() {
  return (
    <PortalPlaceholderPage
      title="Medical Records"
      description="Access lab reports, prescriptions, diagnoses, and visit records."
      icon={FileText}
    />
  )
}
