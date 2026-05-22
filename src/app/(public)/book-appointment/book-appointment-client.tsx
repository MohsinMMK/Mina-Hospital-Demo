"use client"

import { format } from "date-fns"
import { useActionState, useMemo, useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSearchParams } from "next/navigation"
import { Calendar as CalendarIcon, Clock, User, CheckCircle, ArrowLeft, Star, Search, X, Briefcase } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DoctorImage } from "@/components/ui/doctor-image"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CartoonButton } from "@/components/ui/cartoon-button"
import { submitAppointmentRequest, type AppointmentActionState } from "@/app/(public)/book-appointment/actions"
import { siteConfig } from "@/config/site"
import { PUBLIC_APPOINTMENT_TIME_SLOTS } from "@/lib/data/appointments"
import { getDoctorSpecialties, type PublicDoctor } from "@/lib/data/doctors"

// Experience ranges
const experienceRanges = [
  { value: "0-10", label: "0-10 yrs", min: 0, max: 10 },
  { value: "10-20", label: "10-20 yrs", min: 10, max: 20 },
  { value: "20+", label: "20+ yrs", min: 20, max: 100 },
]

const initialAppointmentState: AppointmentActionState = {
  status: "idle",
  message: "",
}

export function BookAppointmentClient({ doctors }: { doctors: PublicDoctor[] }) {
  const searchParams = useSearchParams()
  const doctorParam = searchParams.get("doctor")
  const specialtyParam = searchParams.get("specialty")
  const specialties = useMemo(() => getDoctorSpecialties(doctors), [doctors])

  const initialDoctor = doctorParam
    ? doctors.find((d) => String(d.id) === doctorParam || d.slug === doctorParam) || null
    : null
  const initialSpecialty = !initialDoctor && specialtyParam
    ? specialties.find(
        (s) => s.toLowerCase() === specialtyParam.toLowerCase() ||
          s.toLowerCase().includes(specialtyParam.toLowerCase()) ||
          specialtyParam.toLowerCase().includes(s.toLowerCase())
      ) || "all"
    : "all"

  const [step, setStep] = useState(initialDoctor ? 2 : 1)
  const [selectedDoctor, setSelectedDoctor] = useState<PublicDoctor | null>(initialDoctor)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState("")
  const [formState, formAction, isPending] = useActionState(
    submitAppointmentRequest,
    initialAppointmentState
  )
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty)
  const [selectedExperience, setSelectedExperience] = useState("all")

  const doctor = selectedDoctor
  const getFieldError = (field: keyof NonNullable<AppointmentActionState["fieldErrors"]>) =>
    formState.fieldErrors?.[field]?.[0]

  // Filter doctors based on all criteria
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesName = doc.name.toLowerCase().includes(query)
        const matchesSpecialty = doc.specialty.toLowerCase().includes(query)
        if (!matchesName && !matchesSpecialty) return false
      }

      // Specialty filter
      if (selectedSpecialty !== "all" && doc.specialty !== selectedSpecialty) {
        return false
      }

      // Experience filter
      if (selectedExperience !== "all") {
        const range = experienceRanges.find(r => r.value === selectedExperience)
        if (range && (doc.experience < range.min || doc.experience >= range.max)) {
          return false
        }
      }

      return true
    })
  }, [doctors, searchQuery, selectedSpecialty, selectedExperience])

  const hasActiveFilters = searchQuery.length > 0 || selectedSpecialty !== "all" || selectedExperience !== "all"

  const handleClearFilters = () => {
    setSearchQuery("")
    setSelectedSpecialty("all")
    setSelectedExperience("all")
  }

  // Disable past dates and weekends
  const disabledDays = [
    { before: new Date() },
    { dayOfWeek: [0] }, // Sunday
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cal.com-inspired Booking Interface */}
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">

        {/* Step 1: Select Doctor */}
        {step === 1 && (
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                Book an Appointment
              </h1>
              <p className="text-gray-500">
                Select a doctor to schedule your visit
              </p>
            </div>

            {/* Filter Bar */}
            <div className="bg-white border rounded-xl p-4 shadow-sm mb-6">
              <div className="flex flex-col gap-4">
                {/* Search + Filters Row */}
                <div className="flex flex-col lg:flex-row gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1 min-w-0 lg:max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search doctors..."
                      className="pl-10 h-11 bg-gray-50 border-gray-200"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Specialty Filter */}
                  <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                    <SelectTrigger className="h-11 w-full lg:w-[200px] bg-gray-50 border-gray-200">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <SelectValue placeholder="Specialty" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Specialties</SelectItem>
                      {specialties.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Experience Filter */}
                  <Select value={selectedExperience} onValueChange={setSelectedExperience}>
                    <SelectTrigger className="h-11 w-full lg:w-[160px] bg-gray-50 border-gray-200">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-gray-500" />
                        <SelectValue placeholder="Experience" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Experience</SelectItem>
                      {experienceRanges.map((range) => (
                        <SelectItem key={range.value} value={range.value}>
                          {range.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Clear Filters */}
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearFilters}
                      className="h-11 text-gray-500 hover:text-gray-700"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  )}
                </div>

                {/* Active Filters + Count */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                    {selectedSpecialty !== "all" && (
                      <Badge
                        variant="secondary"
                        className="bg-[#2853aa]/10 text-[#2853aa] hover:bg-[#2853aa]/20 cursor-pointer px-3 py-1.5"
                        onClick={() => setSelectedSpecialty("all")}
                      >
                        <span className="font-medium">Specialty:</span>
                        <span className="ml-1">{selectedSpecialty}</span>
                        <X className="h-3 w-3 ml-2" />
                      </Badge>
                    )}
                    {selectedExperience !== "all" && (
                      <Badge
                        variant="secondary"
                        className="bg-[#2853aa]/10 text-[#2853aa] hover:bg-[#2853aa]/20 cursor-pointer px-3 py-1.5"
                        onClick={() => setSelectedExperience("all")}
                      >
                        <span className="font-medium">Experience:</span>
                        <span className="ml-1">{experienceRanges.find(r => r.value === selectedExperience)?.label}</span>
                        <X className="h-3 w-3 ml-2" />
                      </Badge>
                    )}
                    {searchQuery && (
                      <Badge
                        variant="secondary"
                        className="bg-[#2853aa]/10 text-[#2853aa] hover:bg-[#2853aa]/20 cursor-pointer px-3 py-1.5"
                        onClick={() => setSearchQuery("")}
                      >
                        <span className="font-medium">Search:</span>
                        <span className="ml-1">&quot;{searchQuery}&quot;</span>
                        <X className="h-3 w-3 ml-2" />
                      </Badge>
                    )}
                    <span className="text-sm text-gray-500 ml-auto">
                      {filteredDoctors.length} doctors found
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Doctors Grid */}
            {filteredDoctors.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[calc(100vh-400px)] sm:max-h-[500px] overflow-y-auto pr-2 pb-20 sm:pb-0">
                {filteredDoctors.map((doc) => {
                  const isSelected = selectedDoctor?.id === doc.id

                  return (
                    <button
                      key={doc.id}
                      type="button"
                      className={`w-full cursor-pointer rounded-xl border bg-card p-4 text-left text-card-foreground shadow transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2853aa] focus-visible:ring-offset-2 ${
                        isSelected ? "ring-2 ring-[#2853aa] shadow-md" : "hover:border-gray-300"
                      }`}
                      aria-pressed={isSelected}
                      aria-label={`Select ${doc.name}, ${doc.specialty}`}
                      onClick={() => setSelectedDoctor(doc)}
                    >
                      <span className="flex items-center gap-3">
                        <DoctorImage
                          src={doc.image}
                          alt={doc.name}
                          width={48}
                          height={48}
                          className="rounded-full object-cover"
                        />
                        <span className="flex-1 min-w-0">
                          <span className="block truncate font-semibold text-gray-900">
                            {doc.name}
                          </span>
                          <span className="block text-sm text-gray-500">{doc.specialty}</span>
                          <span className="mt-1 flex items-center gap-2">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs text-gray-600">{doc.rating}</span>
                            <span className="text-xs text-gray-400">{doc.experience} yrs</span>
                          </span>
                        </span>
                        {isSelected && (
                          <CheckCircle className="h-5 w-5 text-[#2853aa] shrink-0" />
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl border">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No doctors found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters</p>
                <Button variant="outline" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              </div>
            )}

            {/* Continue Button - Sticky on mobile */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg sm:relative sm:bottom-auto sm:left-auto sm:right-auto sm:p-0 sm:bg-transparent sm:border-0 sm:shadow-none sm:mt-8 flex justify-center z-50">
              <CartoonButton
                label="Continue"
                onClick={() => setStep(2)}
                disabled={!selectedDoctor}
                className="w-full sm:w-auto sm:min-w-[200px]"
              />
            </div>
          </div>
        )}

        {/* Step 2: Calendar + Time Selection (Cal.com style) */}
        {step === 2 && doctor && (
          <Card className="max-w-4xl mx-auto overflow-hidden">
            {/* Step 2 Content */}
            <div className="flex flex-col sm:flex-row border-t h-auto sm:h-[400px]">
              {/* Left Side - Calendar */}
              <div className="flex-1 p-0 py-4 sm:p-4 flex items-start justify-center bg-white">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    setSelectedDate(date)
                    setSelectedTime("")
                  }}
                  disabled={disabledDays}
                  className="rounded-md border-0 scale-95 sm:scale-100 origin-top"
                />
              </div>

              {/* Right Side - Time Slots */}
              <div className="relative w-full h-80 sm:h-full sm:w-72 border-t sm:border-t-0 sm:border-l bg-gray-50/50">
                <ScrollArea className="h-full">
                  <div className="p-4 space-y-4">
                    {selectedDate ? (
                      <>
                        <div className="flex h-5 shrink-0 items-center justify-between">
                          <p className="font-medium text-sm">
                            {format(selectedDate, "EEEE, d MMMM")}
                          </p>
                          <span className="text-xs text-gray-500">{PUBLIC_APPOINTMENT_TIME_SLOTS.length} slots</span>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-2 gap-2">
                          {PUBLIC_APPOINTMENT_TIME_SLOTS.map((time) => (
                            <Button
                              key={time}
                              onClick={() => setSelectedTime(time)}
                              variant={selectedTime === time ? "default" : "outline"}
                              size="sm"
                              className={`w-full text-xs ${selectedTime === time ? 'bg-[#3b82f6] hover:bg-[#2563eb]' : 'bg-white'}`}
                            >
                              {time}
                            </Button>
                          ))}
                        </div>
                        
                        {selectedTime && (
                          <div className="pt-4 flex justify-center sticky bottom-0 pb-2">
                             <CartoonButton
                              label="Continue"
                              onClick={() => setStep(3)}
                              className="w-full shadow-lg"
                            />
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-4 text-gray-500 opacity-60">
                        <CalendarIcon className="h-10 w-10 mb-3" />
                        <p className="text-sm font-medium">Select a date</p>
                        <p className="text-xs mt-1">to view available times</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </Card>
        )}

        {/* Step 3: Contact Details */}
        {step === 3 && doctor && selectedDate && (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-6 md:p-8">
              {/* Back Button */}
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm">Back</span>
              </button>

              {/* Booking Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-4">
                  <DoctorImage
                    src={doctor.image}
                    alt={doctor.name}
                    width={48}
                    height={48}
                    className="rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                    <p className="text-sm text-gray-500">{doctor.specialty}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <CalendarIcon className="h-4 w-4" />
                    <span>
                      {selectedDate.toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{selectedTime}</span>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div>
                <h2 className="font-semibold text-gray-900 mb-4">Your Details</h2>
                {formState.message && (
                  <div
                    aria-live="polite"
                    className={`mb-4 rounded-lg border p-3 text-sm ${
                      formState.status === "success"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    <p>{formState.message}</p>
                    {formState.bookingReference && (
                      <p className="mt-1 text-xs">Reference: {formState.bookingReference}</p>
                    )}
                  </div>
                )}

                <form action={formAction} className="space-y-4">
                  <input type="hidden" name="doctorId" value={String(doctor.id)} />
                  <input type="hidden" name="doctorSlug" value={doctor.slug} />
                  <input
                    type="hidden"
                    name="appointmentDate"
                    value={format(selectedDate, "yyyy-MM-dd")}
                  />
                  <input type="hidden" name="appointmentTime" value={selectedTime} />

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="John Doe"
                        required
                        aria-invalid={Boolean(getFieldError("name"))}
                        aria-describedby={getFieldError("name") ? "name-error" : undefined}
                      />
                      {getFieldError("name") && (
                        <p id="name-error" className="text-sm text-red-600">
                          {getFieldError("name")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        required
                        aria-invalid={Boolean(getFieldError("phone"))}
                        aria-describedby={getFieldError("phone") ? "phone-error" : undefined}
                      />
                      {getFieldError("phone") && (
                        <p id="phone-error" className="text-sm text-red-600">
                          {getFieldError("phone")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        aria-invalid={Boolean(getFieldError("email"))}
                        aria-describedby={getFieldError("email") ? "email-error" : undefined}
                      />
                      {getFieldError("email") && (
                        <p id="email-error" className="text-sm text-red-600">
                          {getFieldError("email")}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="age">Age *</Label>
                      <Input
                        id="age"
                        name="age"
                        type="number"
                        min="0"
                        max="120"
                        placeholder="25"
                        required
                        aria-invalid={Boolean(getFieldError("age"))}
                        aria-describedby={getFieldError("age") ? "age-error" : undefined}
                      />
                      {getFieldError("age") && (
                        <p id="age-error" className="text-sm text-red-600">
                          {getFieldError("age")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reason">Reason for Visit (Optional)</Label>
                    <Textarea
                      id="reason"
                      name="reason"
                      placeholder="Briefly describe your symptoms or concern..."
                      rows={3}
                      aria-invalid={Boolean(getFieldError("reason"))}
                      aria-describedby={getFieldError("reason") ? "reason-error" : undefined}
                    />
                    {getFieldError("reason") && (
                      <p id="reason-error" className="text-sm text-red-600">
                        {getFieldError("reason")}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <CartoonButton
                      label={
                        isPending
                          ? "Submitting..."
                          : formState.status === "success"
                            ? "Request Sent"
                            : "✓ Confirm Booking"
                      }
                      type="submit"
                      color="bg-[#2853aa]"
                      disabled={isPending || formState.status === "success"}
                      className="w-full sm:w-auto sm:min-w-[250px]"
                    />
                  </div>

                  <p className="text-xs text-center text-gray-500">
                    By booking, you agree to our terms of service and privacy policy
                  </p>
                </form>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <div className="text-center mt-12">
          <p className="text-gray-500 text-sm">
            Need help? Call us at{" "}
            <a
              href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
              className="text-[#2853aa] font-medium hover:underline"
            >
              {siteConfig.contact.phone}
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

