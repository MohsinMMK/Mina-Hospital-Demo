import Link from "next/link"
import { Star } from "lucide-react"

import { CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DoctorImage } from "@/components/ui/doctor-image"
import { Button } from "@/components/ui/button"

export interface Doctor {
  id: number | string
  name: string
  slug: string
  specialty: string
  qualification: string
  experience: number
  rating: number
  reviews: number
  image: string
  available: boolean
}

interface DoctorCardProps {
  doctor: Doctor
  animated?: boolean
  animationDelay?: number
}

export function DoctorCard({ doctor, animated = false, animationDelay = 0 }: DoctorCardProps) {
  return (
    <div
      className={`card-surface group overflow-hidden ${animated ? "animate-fade-in-up" : ""}`}
      style={animated ? { animationDelay: `${animationDelay}ms` } : undefined}
    >
      <div className="p-4 pb-0">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-secondary">
          <DoctorImage src={doctor.image} alt={doctor.name} className="object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute right-3 top-3">
            <Badge variant={doctor.available ? "success" : "secondary"}>{doctor.available ? "Available" : "Unavailable"}</Badge>
          </div>
        </div>
      </div>

      <CardContent className="p-6">
        <h3 className="line-clamp-1 text-lg font-semibold tracking-tight text-foreground">
          <Link href={`/doctors/${doctor.slug}`} className="transition-colors hover:text-primary">{doctor.name}</Link>
        </h3>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-primary">{doctor.specialty}</p>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{doctor.qualification}</p>

        <div className="my-5 grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center text-sm">
          <div>
            <div className="flex items-center justify-center gap-1 font-number font-medium text-foreground"><Star className="h-4 w-4 fill-primary text-primary" />{doctor.rating}</div>
            <span className="text-xs text-muted-foreground">Rating</span>
          </div>
          <div>
            <div className="font-number font-medium text-foreground">{doctor.experience}+</div>
            <span className="text-xs text-muted-foreground">Years</span>
          </div>
          <div>
            <div className="font-number font-medium text-foreground">{doctor.reviews}</div>
            <span className="text-xs text-muted-foreground">Reviews</span>
          </div>
        </div>

        {doctor.available ? (
          <Button className="w-full" asChild>
            <Link href={`/book-appointment?doctor=${doctor.slug}`}>Book Appointment</Link>
          </Button>
        ) : (
          <Button disabled className="w-full">Currently Unavailable</Button>
        )}
      </CardContent>
    </div>
  )
}
