import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function PortalPlaceholderPage({
  title,
  description,
  icon: Icon,
  actionHref,
  actionLabel,
}: {
  title: string
  description: string
  icon: LucideIcon
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-3xl bg-[#0a0b0d]/10">
            <Icon className="h-6 w-6 text-[#0a0b0d]" aria-hidden="true" />
          </div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            This protected portal section is ready for live patient data once
            matching Supabase records and workflows are connected.
          </p>
          {actionHref && actionLabel ? (
            <Button asChild>
              <Link href={actionHref}>{actionLabel}</Link>
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
