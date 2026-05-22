"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Briefcase, Globe, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DoctorCard } from "@/components/shared/doctor-card"
import { FilterBar, type FilterConfig } from "@/components/shared/filter-bar"
import { siteConfig } from "@/config/site"
import { getDoctorSpecialties, type PublicDoctor } from "@/lib/data/doctors"

const experienceRanges = [
  { value: "0-10", label: "0-10 years", min: 0, max: 10 },
  { value: "10-20", label: "10-20 years", min: 10, max: 20 },
  { value: "20-30", label: "20-30 years", min: 20, max: 30 },
  { value: "30+", label: "30+ years", min: 30, max: 100 },
]

interface DoctorsDirectoryClientProps {
  initialDoctors: PublicDoctor[]
  isUsingFallback: boolean
}

export function DoctorsDirectoryClient({
  initialDoctors,
  isUsingFallback,
}: DoctorsDirectoryClientProps) {
  const searchParams = useSearchParams()
  const specialtyParam = searchParams.get("specialty")
  const doctors = initialDoctors

  const [searchQuery, setSearchQuery] = useState("")
  const [filterValues, setFilterValues] = useState<Record<string, string>>({
    specialty: specialtyParam || "all",
    experience: "all",
    language: "all",
  })

  const specialties = useMemo(() => getDoctorSpecialties(doctors), [doctors])

  const languages = useMemo(
    () => [...new Set(doctors.flatMap((doctor) => doctor.languages))].sort(),
    [doctors]
  )

  const filterConfigs: FilterConfig[] = useMemo(
    () => [
      {
        id: "specialty",
        label: "Specialty",
        icon: <User className="h-4 w-4" />,
        placeholder: "All Specialties",
        options: specialties.map((specialty) => ({
          value: specialty,
          label: specialty,
          count: doctors.filter((doctor) => doctor.specialty === specialty).length,
        })),
      },
      {
        id: "experience",
        label: "Experience",
        icon: <Briefcase className="h-4 w-4" />,
        placeholder: "All Experience",
        options: experienceRanges.map((range) => ({
          value: range.value,
          label: range.label,
          count: doctors.filter(
            (doctor) => doctor.experience >= range.min && doctor.experience < range.max
          ).length,
        })),
      },
      {
        id: "language",
        label: "Language",
        icon: <Globe className="h-4 w-4" />,
        placeholder: "All Languages",
        options: languages.map((language) => ({
          value: language,
          label: language,
          count: doctors.filter((doctor) => doctor.languages.includes(language)).length,
        })),
      },
    ],
    [doctors, languages, specialties]
  )

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesName = doctor.name.toLowerCase().includes(query)
        const matchesSpecialty = doctor.specialty.toLowerCase().includes(query)
        if (!matchesName && !matchesSpecialty) return false
      }

      if (filterValues.specialty && filterValues.specialty !== "all") {
        if (doctor.specialty !== filterValues.specialty) return false
      }

      if (filterValues.experience && filterValues.experience !== "all") {
        const range = experienceRanges.find((item) => item.value === filterValues.experience)
        if (range && (doctor.experience < range.min || doctor.experience >= range.max)) {
          return false
        }
      }

      if (filterValues.language && filterValues.language !== "all") {
        if (!doctor.languages.includes(filterValues.language)) return false
      }

      return true
    })
  }, [doctors, filterValues, searchQuery])

  const handleFilterChange = (filterId: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [filterId]: value }))
  }

  const handleClearAll = () => {
    setSearchQuery("")
    setFilterValues({
      specialty: "all",
      experience: "all",
      language: "all",
    })
  }

  return (
    <div className="min-h-screen">
      <section className="relative py-20 bg-[#3b82f6]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <span className="text-white/70 font-semibold text-sm uppercase tracking-wider">
              Our Team
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mt-3 mb-6">
              Meet Our Expert Doctors
            </h1>
            <p className="text-gray-300 text-lg">
              Our team of 50+ highly qualified specialists are committed to providing
              you with the best medical care. Find the right doctor for your needs.
            </p>
          </div>
        </div>
      </section>

      <section className="py-6 bg-gray-50 sticky top-16 z-40 border-b">
        <div className="container mx-auto px-4">
          <FilterBar
            filters={filterConfigs}
            values={filterValues}
            onFilterChange={handleFilterChange}
            onClearAll={handleClearAll}
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search doctors by name or specialty..."
            resultsCount={filteredDoctors.length}
            resultsLabel="doctors found"
          />
          {isUsingFallback && (
            <p className="mt-3 rounded-lg border border-[#3b82f6]/20 bg-white px-4 py-2 text-sm text-gray-600">
              Showing demo doctor profiles while live doctor data is unavailable.
            </p>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          {filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
              {filteredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No doctors found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search query</p>
              <Button variant="outline" onClick={handleClearAll}>
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#2853aa] mb-6">
            Can&apos;t Find the Right Doctor?
          </h2>
          <p className="text-gray-600 text-lg mb-8 max-w-2xl mx-auto">
            Contact us and our patient care team will help you find the most suitable
            specialist for your healthcare needs.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}>
                Call Us: {siteConfig.contact.phone}
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/contact">Send Inquiry</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
