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
  details,
}: AdminSectionShellProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0a0b0d]">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#0a0b0d]/10">
            <Construction className="h-6 w-6 text-[#0a0b0d]" aria-hidden="true" />
          </div>
          <CardTitle>{title} workspace coming next</CardTitle>
          <CardDescription>
            Route shell exists so admin navigation stays valid while CRUD screens are scoped.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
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
