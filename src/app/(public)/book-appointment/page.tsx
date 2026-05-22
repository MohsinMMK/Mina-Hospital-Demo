import { Suspense } from "react"

import { BookAppointmentClient } from "@/app/(public)/book-appointment/book-appointment-client"
import { getPublicDoctors } from "@/lib/data/doctors.server"

export const revalidate = 3600

export default async function BookAppointmentPage() {
  const { doctors } = await getPublicDoctors()

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2853aa] mx-auto mb-4" />
            <p className="text-gray-500">Loading...</p>
          </div>
        </div>
      }
    >
      <BookAppointmentClient doctors={doctors} />
    </Suspense>
  )
}
