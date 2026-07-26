import { Suspense } from "react"

import { DoctorsDirectoryClient } from "@/app/(public)/doctors/doctors-directory-client"
import { getPublicDoctors } from "@/lib/data/doctors.server"

export const revalidate = 3600

export default async function DoctorsPage() {
  const { doctors, isFallback } = await getPublicDoctors()

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-muted flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0a0b0d] mx-auto mb-4" />
            <p className="text-muted-foreground">Loading doctors...</p>
          </div>
        </div>
      }
    >
      <DoctorsDirectoryClient initialDoctors={doctors} isUsingFallback={isFallback} />
    </Suspense>
  )
}
