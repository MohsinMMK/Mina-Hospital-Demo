import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  Calendar,
  FileText,
  MessageSquare,
  CreditCard,
  Clock,
  ArrowRight,
  CheckCircle,
  AlertCircle,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getFirstName, getPortalUser, type PatientProfile } from "@/lib/portal/user"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import type { Tables } from "@/types/database"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your appointments, medical records, and healthcare journey.",
}

type AppointmentRow = Pick<
  Tables<"appointments">,
  "id" | "doctor_id" | "department_id" | "appointment_date" | "appointment_time" | "type" | "status"
>

type DoctorRow = Pick<Tables<"doctors">, "id" | "name" | "image_url" | "department_id">
type DepartmentRow = Pick<Tables<"departments">, "id" | "name">
type MedicalRecordRow = Pick<Tables<"medical_records">, "id" | "title" | "record_type" | "created_at">

type DashboardAppointment = AppointmentRow & {
  doctorName: string
  specialty: string
  imageUrl: string | null
}

type DashboardData = {
  portalUser: ReturnType<typeof getPortalUser>
  hasPatientProfile: boolean
  upcomingAppointments: DashboardAppointment[]
  recentRecords: MedicalRecordRow[]
  unreadMessages: number
}

const quickActions = [
  { name: "Book Appointment", href: "/appointments/new", icon: Calendar },
  { name: "View Records", href: "/medical-records", icon: FileText },
  { name: "Send Message", href: "/messages", icon: MessageSquare },
  { name: "Pay Bills", href: "/billing", icon: CreditCard },
]

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`))
}

function formatTime(time: string) {
  const [hourValue, minuteValue] = time.split(":")
  const hour = Number(hourValue)
  const minute = Number(minuteValue)

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return time
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2026, 0, 1, hour, minute))
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ")
}

function getStatusVariant(status: string) {
  if (["confirmed", "scheduled", "completed"].includes(status.toLowerCase())) {
    return "success" as const
  }

  if (["pending", "requested"].includes(status.toLowerCase())) {
    return "warning" as const
  }

  return "outline" as const
}

function getInitials(name: string) {
  const source = name.replace(/^Dr\.\s+/i, "").trim() || "Doctor"
  const parts = source.split(/\s+/)

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

async function getDashboardData(): Promise<DashboardData> {
  if (!isSupabaseConfigured()) {
    return {
      portalUser: getPortalUser(null, null),
      hasPatientProfile: false,
      upcomingAppointments: [],
      recentRecords: [],
      unreadMessages: 0,
    }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: patient } = await supabase
    .from("patients")
    .select("id, user_id, full_name, phone, email")
    .eq("user_id", user.id)
    .maybeSingle()

  const patientProfile = patient as PatientProfile | null
  const portalUser = getPortalUser(user, patientProfile)

  if (!patientProfile) {
    return {
      portalUser,
      hasPatientProfile: false,
      upcomingAppointments: [],
      recentRecords: [],
      unreadMessages: 0,
    }
  }

  const today = new Date().toISOString().slice(0, 10)
  const [{ data: appointmentRows }, { data: recordRows }, { count: unreadMessages }] =
    await Promise.all([
      supabase
        .from("appointments")
        .select("id, doctor_id, department_id, appointment_date, appointment_time, type, status")
        .eq("patient_id", patientProfile.id)
        .gte("appointment_date", today)
        .order("appointment_date", { ascending: true })
        .order("appointment_time", { ascending: true })
        .limit(3),
      supabase
        .from("medical_records")
        .select("id, title, record_type, created_at")
        .eq("patient_id", patientProfile.id)
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("receiver_id", patientProfile.id)
        .eq("is_read", false),
    ])

  const appointments = (appointmentRows ?? []) as AppointmentRow[]
  const recentRecords = (recordRows ?? []) as MedicalRecordRow[]
  const doctorIds = Array.from(
    new Set(appointments.map((appointment) => appointment.doctor_id).filter(Boolean))
  ) as string[]
  const appointmentDepartmentIds = appointments
    .map((appointment) => appointment.department_id)
    .filter(Boolean) as string[]

  const { data: doctorRows } = doctorIds.length
    ? await supabase
        .from("doctors")
        .select("id, name, image_url, department_id")
        .in("id", doctorIds)
    : { data: [] }

  const doctors = (doctorRows ?? []) as DoctorRow[]
  const doctorDepartmentIds = doctors
    .map((doctor) => doctor.department_id)
    .filter(Boolean) as string[]
  const departmentIds = Array.from(new Set([...appointmentDepartmentIds, ...doctorDepartmentIds]))

  const { data: departmentRows } = departmentIds.length
    ? await supabase.from("departments").select("id, name").in("id", departmentIds)
    : { data: [] }

  const doctorMap = new Map(doctors.map((doctor) => [doctor.id, doctor]))
  const departmentMap = new Map(
    ((departmentRows ?? []) as DepartmentRow[]).map((department) => [department.id, department.name])
  )

  return {
    portalUser,
    hasPatientProfile: true,
    upcomingAppointments: appointments.map((appointment) => {
      const doctor = appointment.doctor_id ? doctorMap.get(appointment.doctor_id) : null
      const specialty =
        (appointment.department_id ? departmentMap.get(appointment.department_id) : null) ??
        (doctor?.department_id ? departmentMap.get(doctor.department_id) : null) ??
        "General Consultation"

      return {
        ...appointment,
        doctorName: doctor?.name ?? "MINA Care Team",
        specialty,
        imageUrl: doctor?.image_url ?? null,
      }
    }),
    recentRecords,
    unreadMessages: unreadMessages ?? 0,
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Welcome back, {getFirstName(data.portalUser.name)}!
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s an overview of your healthcare activity
          </p>
        </div>
        <Button asChild>
          <Link href="/appointments/new">
            <Calendar className="mr-2 h-4 w-4" aria-hidden="true" />
            Book Appointment
          </Link>
        </Button>
      </div>

      {!data.hasPatientProfile ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 text-sm text-foreground">
            Patient profile details are not linked yet. Dashboard will show appointments,
            records, and messages once your portal profile is connected.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {quickActions.map((action) => (
          <Link key={action.name} href={action.href}>
            <Card className="h-full cursor-pointer transition-colors hover:border-primary/30 hover:bg-primary/5">
              <CardContent className="flex flex-col items-center p-4 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <action.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <span className="text-sm font-medium">{action.name}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Appointments</CardTitle>
                <CardDescription>Your scheduled visits</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/appointments">
                  View All
                  <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.upcomingAppointments.length > 0 ? (
                data.upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center gap-4 rounded-xl border bg-muted/50 p-4"
                  >
                    <Avatar className="h-12 w-12">
                      {appointment.imageUrl ? (
                        <AvatarImage src={appointment.imageUrl} alt="" />
                      ) : null}
                      <AvatarFallback>{getInitials(appointment.doctorName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="truncate font-medium">{appointment.doctorName}</h4>
                        <Badge
                          variant={getStatusVariant(appointment.status)}
                          className="shrink-0 capitalize"
                        >
                          {getStatusVariant(appointment.status) === "success" ? (
                            <CheckCircle className="mr-1 h-3 w-3" aria-hidden="true" />
                          ) : (
                            <AlertCircle className="mr-1 h-3 w-3" aria-hidden="true" />
                          )}
                          {formatStatus(appointment.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{appointment.specialty}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-4 text-sm">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {formatDate(appointment.appointment_date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatTime(appointment.appointment_time)}
                        </span>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <Link href="/appointments">View</Link>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">No upcoming appointments</p>
                  <Button className="mt-4" asChild>
                    <Link href="/appointments/new">Book Now</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Recent Records</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/medical-records">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recentRecords.length > 0 ? (
                data.recentRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between border-b py-2 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{record.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(record.created_at.slice(0, 10))}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">
                      {formatStatus(record.record_type)}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No recent medical records
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Messages</CardTitle>
              <Badge variant={data.unreadMessages > 0 ? "secondary" : "outline"}>
                {data.unreadMessages} New
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="py-4 text-center">
                <MessageSquare className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {data.unreadMessages > 0
                    ? `You have ${data.unreadMessages} unread messages`
                    : "No unread messages"}
                </p>
                <Button className="mt-3" size="sm" asChild>
                  <Link href="/messages">View Messages</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Billing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Billing records are not connected to portal data yet.
              </p>
              <Button size="sm" className="mt-3 w-full" asChild>
                <Link href="/billing">View Billing</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
