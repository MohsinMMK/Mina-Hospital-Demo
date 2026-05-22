import { Suspense } from "react"

import { DoctorsDirectoryClient } from "@/app/(public)/doctors/doctors-directory-client"
import { getPublicDoctors } from "@/lib/data/doctors.server"

export const revalidate = 3600

export default async function DoctorsPage() {
  const { doctors, isFallback } = await getPublicDoctors()

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2853aa] mx-auto mb-4" />
            <p className="text-gray-500">Loading doctors...</p>
          </div>
        </div>
      }
    >
      <DoctorsDirectoryClient initialDoctors={doctors} isUsingFallback={isFallback} />
    </Suspense>
  )
}
