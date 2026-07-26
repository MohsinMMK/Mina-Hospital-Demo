import { Metadata } from "next"
import Link from "next/link"
import {
  Activity,
  ArrowRight,
  Calendar,
  Clock,
  Inbox,
  Star,
  UserCog,
  Users,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getAdminDashboardData } from "@/lib/data/admin"

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Hospital administration dashboard - manage doctors, appointments, and patients.",
}

export const dynamic = "force-dynamic"

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`))
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "PT"
}

function getStatusVariant(status: string) {
  if (status === "confirmed" || status === "completed") return "success"
  if (status === "pending") return "warning"
  if (status === "cancelled") return "destructive"
  return "outline"
}

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData()
  const stats = [
    {
      title: "Total Patients",
      value: data.stats.totalPatients.toLocaleString("en-IN"),
      description: "Profiles stored in patients table",
      icon: Users,
    },
    {
      title: "Active Doctors",
      value: data.stats.activeDoctors.toLocaleString("en-IN"),
      description: "Doctors marked active",
      icon: UserCog,
    },
    {
      title: "Pending Requests",
      value: data.stats.pendingRequests.toLocaleString("en-IN"),
      description: "Public booking requests awaiting review",
      icon: Inbox,
    },
    {
      title: "Today's Requests",
      value: data.stats.todaysRequests.toLocaleString("en-IN"),
      description: "Requested appointment date is today",
      icon: Calendar,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Live admin overview from protected Supabase tables.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/doctors">Manage Doctors</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/appointments">Review Requests</Link>
          </Button>
        </div>
      </div>

      {data.errors.length > 0 && (
        <Card className="border-warning/20 bg-warning-muted">
          <CardContent className="p-4">
            <p className="font-medium text-warning">Some admin data could not load.</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-warning">
              {data.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <stat.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <Badge variant="outline">Live</Badge>
              </div>
              <div className="mt-4">
                <p className="font-number text-2xl font-semibold text-foreground">{stat.value}</p>
                <p className="text-sm font-medium">{stat.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Appointment Requests</CardTitle>
                <CardDescription>Latest public booking submissions</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/appointments">
                  View All
                  <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {data.recentRequests.length > 0 ? (
                <div className="space-y-4">
                  {data.recentRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex flex-col gap-4 rounded-xl border bg-muted/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {getInitials(request.patientName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium">{request.patientName}</h4>
                          <p className="text-sm text-muted-foreground">
                            {request.doctorName} - {request.specialty}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-sm text-muted-foreground sm:text-right">
                          <div className="flex items-center gap-1 sm:justify-end">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {formatDate(request.requestedDate)}
                          </div>
                          <div className="mt-1 flex items-center gap-1 sm:justify-end">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {request.requestedTime}
                          </div>
                        </div>
                        <Badge variant={getStatusVariant(request.status)}>
                          {request.status === "pending" && (
                            <Activity className="mr-1 h-3 w-3" aria-hidden="true" />
                          )}
                          {request.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center">
                  <Inbox className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                  <p className="font-medium">No appointment requests found</p>
                  <p className="text-sm text-muted-foreground">
                    New public booking submissions will appear here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Doctor Directory Snapshot</CardTitle>
              <CardDescription>Active doctors ordered by rating</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.doctors.length > 0 ? (
                data.doctors.map((doctor, index) => (
                  <div
                    key={doctor.id}
                    className="flex items-center gap-4 rounded-xl p-3 hover:bg-muted"
                  >
                    <span className="w-6 text-lg font-bold text-muted-foreground">
                      #{index + 1}
                    </span>
                    <Avatar>
                      <AvatarImage src={doctor.imageUrl ?? undefined} alt="" />
                      <AvatarFallback>{getInitials(doctor.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{doctor.name}</p>
                      <p className="text-sm text-muted-foreground">{doctor.departmentName}</p>
                    </div>
                    <div className="text-right">
                      <p className="flex items-center justify-end gap-1 font-medium">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        {doctor.rating.toFixed(1)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {doctor.experienceYears} yrs
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <UserCog className="mx-auto mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                  <p className="font-medium">No active doctors found</p>
                  <p className="text-sm text-muted-foreground">
                    Add active doctor records in Supabase to populate this card.
                  </p>
                </div>
              )}
              <Button variant="outline" className="w-full" asChild>
                <Link href="/admin/doctors">Manage Doctors</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
