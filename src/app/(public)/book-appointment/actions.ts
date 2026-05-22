"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { appointmentRequestSchema, type AppointmentRequestInput } from "@/lib/validation/appointment"

export type AppointmentActionState = {
  status: "idle" | "success" | "error"
  message: string
  fieldErrors?: Partial<Record<keyof AppointmentRequestInput, string[]>>
  bookingReference?: string
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

type DepartmentRelation = { name?: unknown } | { name?: unknown }[] | null

type ActiveDoctorRow = {
  id: string
  name: string
  slug: string
  departments?: DepartmentRelation
}

function hasSupabaseWriteEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key || url === "your_supabase_url" || key === "your_supabase_service_role_key") {
    return false
  }

  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

function getDepartmentName(departments: DepartmentRelation) {
  const department = Array.isArray(departments) ? departments[0] : departments

  if (department && typeof department === "object" && "name" in department) {
    return String(department.name || "General Medicine")
  }

  return "General Medicine"
}

function getUnavailableDoctorState(): AppointmentActionState {
  return {
    status: "error",
    message: "Selected doctor is no longer available. Please choose another doctor.",
    fieldErrors: {
      doctorId: ["Please choose an available doctor"],
    },
  }
}

function getFormValue(formData: FormData, key: keyof AppointmentRequestInput) {
  const value = formData.get(key)

  return typeof value === "string" ? value : ""
}

export async function submitAppointmentRequest(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  const parsed = appointmentRequestSchema.safeParse({
    doctorId: getFormValue(formData, "doctorId"),
    doctorSlug: getFormValue(formData, "doctorSlug"),
    appointmentDate: getFormValue(formData, "appointmentDate"),
    appointmentTime: getFormValue(formData, "appointmentTime"),
    name: getFormValue(formData, "name"),
    phone: getFormValue(formData, "phone"),
    email: getFormValue(formData, "email"),
    age: getFormValue(formData, "age"),
    reason: getFormValue(formData, "reason"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const input = parsed.data

  if (!hasSupabaseWriteEnv()) {
    return {
      status: "error",
      message: "Booking service is unavailable. Please call us to schedule this appointment.",
    }
  }

  if (!UUID_PATTERN.test(input.doctorId)) {
    return getUnavailableDoctorState()
  }

  const supabase = createAdminClient()
  const { data: doctor, error: doctorError } = await supabase
    .from("doctors")
    .select("id, name, slug, departments(name)")
    .eq("id", input.doctorId)
    .eq("slug", input.doctorSlug)
    .eq("is_active", true)
    .single()

  if (doctorError || !doctor) {
    return getUnavailableDoctorState()
  }

  const activeDoctor = doctor as ActiveDoctorRow
  const reason = input.reason?.trim() || null

  const { data, error } = await supabase
    .from("appointment_requests")
    .insert({
      doctor_id: activeDoctor.id,
      doctor_slug: activeDoctor.slug,
      doctor_name: activeDoctor.name,
      specialty: getDepartmentName(activeDoctor.departments ?? null),
      requested_date: input.appointmentDate,
      requested_time: input.appointmentTime,
      patient_name: input.name,
      phone: input.phone,
      email: input.email ?? null,
      age: input.age,
      reason,
      status: "pending",
      source: "public_booking",
    })
    .select("id")
    .single()

  if (error) {
    return {
      status: "error",
      message: "We could not submit your appointment request. Please try again or call us.",
    }
  }

  return {
    status: "success",
    message: "Appointment request received. Our team will call you to confirm.",
    bookingReference: data.id,
  }
}
