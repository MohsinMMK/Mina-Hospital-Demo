import type { Metadata } from "next"
import { CreditCard } from "lucide-react"

import { PortalPlaceholderPage } from "@/components/portal/portal-placeholder-page"

export const metadata: Metadata = {
  title: "Billing",
  description: "Review billing and payment information.",
}

export default function BillingPage() {
  return (
    <PortalPlaceholderPage
      title="Billing"
      description="Review invoices, payment status, and receipts when billing records are connected."
      icon={CreditCard}
    />
  )
}
