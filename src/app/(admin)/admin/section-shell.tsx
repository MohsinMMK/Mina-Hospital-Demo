import Link from "next/link"
import { ArrowLeft, Construction } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type AdminSectionShellProps = {
  title: string
  description: string
  details: string[]
}

export function AdminSectionShell({
  title,
  description,
}: AdminSectionShellProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Construction className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <CardTitle>Workspace unavailable</CardTitle>
          <CardDescription>
            This section is not available yet. Use the dashboard for current tools and live status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" asChild>
            <Link href="/admin">
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Back to Dashboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
