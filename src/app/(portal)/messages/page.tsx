import type { Metadata } from "next"
import { MessageSquare } from "lucide-react"

import { PortalPlaceholderPage } from "@/components/portal/portal-placeholder-page"

export const metadata: Metadata = {
  title: "Messages",
  description: "Read secure messages from your care team.",
}

export default function MessagesPage() {
  return (
    <PortalPlaceholderPage
      title="Messages"
      description="Read secure hospital messages and follow up with your care team."
      icon={MessageSquare}
    />
  )
}
