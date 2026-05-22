import "server-only"

import { redirect } from "next/navigation"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import type { Json, Tables } from "@/types/database"

type AdminUserRow = Pick<
  Tables<"admin_users">,
  "id" | "user_id" | "role" | "permissions"
>

type DoctorDashboardRow = {
  id: string
  name: string
  qualification: string
  experienceYears: number
  rating: number
  imageUrl: string | null
  departmentName: string
}

type AppointmentRequestRow = {
  id: string
  patientName: string
  doctorName: string
  specialty: string
  requestedDate: string
  requestedTime: string
  status: string
  createdAt: string
}

export type AdminProfile = {
  id: string
  userId: string
  role: string
  roleLabel: string
  permissions: Json
  email: string
  displayName: string
  initials: string
}

export type AdminDashboardData = {
  stats: {
    totalPatients: number
    activeDoctors: number
    pendingRequests: number
    todaysRequests: number
  }
  recentRequests: AppointmentRequestRow[]
  doctors: DoctorDashboardRow[]
  errors: string[]
}

type AdminAuthState =
  | { status: "authorized"; admin: AdminProfile }
  | { status: "unauthenticated" | "forbidden" | "unconfigured" }

const emptyDashboardData: AdminDashboardData = {
  stats: {
    totalPatients: 0,
    activeDoctors: 0,
    pendingRequests: 0,
    todaysRequests: 0,
  },
  recentRequests: [],
  doctors: [],
  errors: [],
}

export function getInitials(name: string, email: string) {
  const source = name.trim() || email.split("@")[0] || "Admin"
  const parts = source.split(/\s+/).filter(Boolean)

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "AD"
}

export function getRoleLabel(role: string) {
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

export function getMetadataString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null
}

export function mapAdminProfile(adminUser: AdminUserRow, user: { email?: string; user_metadata?: Record<string, unknown> }): AdminProfile {
  const email = user.email ?? "admin@mina-hospitals.com"
  const displayName =
    getMetadataString(user.user_metadata?.full_name) ??
    getMetadataString(user.user_metadata?.name) ??
    email

  return {
    id: adminUser.id,
    userId: adminUser.user_id,
    role: adminUser.role,
    roleLabel: getRoleLabel(adminUser.role),
    permissions: adminUser.permissions,
    email,
    displayName,
    initials: getInitials(displayName, email),
  }
}

export async function getAdminAuthState(): Promise<AdminAuthState> {
  if (!isSupabaseConfigured()) {
    return { status: "unconfigured" }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { status: "unauthenticated" }
  }

  const { data: adminUser, error: adminError } = await supabase
    .from("admin_users")
    .select("id, user_id, role, permissions")
    .eq("user_id", user.id)
    .in("role", ["super_admin", "admin"])
    .maybeSingle()

  if (adminError || !adminUser) {
    return { status: "forbidden" }
  }

  return {
    status: "authorized",
    admin: mapAdminProfile(adminUser, {
      email: user.email,
      user_metadata: user.user_metadata,
    }),
  }
}

export async function requireAdmin(redirectTo = "/admin") {
  const authState = await getAdminAuthState()

  if (authState.status === "authorized") {
    return authState.admin
  }

  if (authState.status === "unauthenticated" || authState.status === "unconfigured") {
    redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`)
  }

  redirect("/dashboard")
}

export function collectError(errors: string[], label: string, error: { message?: string } | null) {
  if (error?.message) {
    errors.push(`${label}: ${error.message}`)
  }
}

export function getRelationName(relation: unknown) {
  if (Array.isArray(relation)) {
    const first = relation[0]
    return typeof first === "object" && first && "name" in first && typeof first.name === "string"
      ? first.name
      : "Unassigned"
  }

  return typeof relation === "object" &&
    relation &&
    "name" in relation &&
    typeof relation.name === "string"
    ? relation.name
    : "Unassigned"
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  if (!isSupabaseConfigured()) {
    return {
      ...emptyDashboardData,
      errors: ["Supabase is not configured."],
    }
  }

  const authState = await getAdminAuthState()

  if (authState.status !== "authorized") {
    return {
      ...emptyDashboardData,
      errors: ["Current session is not authorized for admin data."],
    }
  }

  const supabase = await createClient()
  const today = new Date().toISOString().slice(0, 10)

  const [
    patientsResult,
    doctorsCountResult,
    pendingRequestsResult,
    todaysRequestsResult,
    recentRequestsResult,
    doctorsResult,
  ] = await Promise.all([
    supabase.from("patients").select("id", { count: "exact", head: true }),
    supabase
      .from("doctors")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("appointment_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("appointment_requests")
      .select("id", { count: "exact", head: true })
      .eq("requested_date", today),
    supabase
      .from("appointment_requests")
      .select("id, patient_name, doctor_name, specialty, requested_date, requested_time, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("doctors")
      .select("id, name, qualification, experience_years, rating, image_url, departments(name)")
      .eq("is_active", true)
      .order("rating", { ascending: false })
      .limit(5),
  ])

  const errors: string[] = []
  collectError(errors, "Patients count", patientsResult.error)
  collectError(errors, "Doctors count", doctorsCountResult.error)
  collectError(errors, "Pending requests count", pendingRequestsResult.error)
  collectError(errors, "Today's requests count", todaysRequestsResult.error)
  collectError(errors, "Recent requests", recentRequestsResult.error)
  collectError(errors, "Doctors list", doctorsResult.error)

  return {
    stats: {
      totalPatients: patientsResult.count ?? 0,
      activeDoctors: doctorsCountResult.count ?? 0,
      pendingRequests: pendingRequestsResult.count ?? 0,
      todaysRequests: todaysRequestsResult.count ?? 0,
    },
    recentRequests: (recentRequestsResult.data ?? []).map((request) => ({
      id: request.id,
      patientName: request.patient_name,
      doctorName: request.doctor_name,
      specialty: request.specialty,
      requestedDate: request.requested_date,
      requestedTime: request.requested_time,
      status: request.status,
      createdAt: request.created_at,
    })),
    doctors: (doctorsResult.data ?? []).map((doctor) => ({
      id: doctor.id,
      name: doctor.name,
      qualification: doctor.qualification,
      experienceYears: doctor.experience_years,
      rating: Number(doctor.rating ?? 0),
      imageUrl: doctor.image_url,
      departmentName: getRelationName(doctor.departments),
    })),
    errors,
  }
}
