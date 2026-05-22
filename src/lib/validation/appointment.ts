import { z } from "zod"

import {
  isPublicAppointmentDateAllowed,
  isPublicAppointmentTimeSlot,
} from "@/lib/data/appointments"

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined
  return value
}

const trimmedString = z.string().trim()

export const appointmentRequestSchema = z.object({
  doctorId: trimmedString.min(1, "Please select a doctor").max(120),
  doctorSlug: trimmedString
    .min(1, "Please select a doctor")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Selected doctor is invalid"),
  appointmentDate: trimmedString.refine(
    (value) => isPublicAppointmentDateAllowed(value),
    "Please choose a future appointment date, Monday through Saturday"
  ),
  appointmentTime: trimmedString.refine(
    (value) => isPublicAppointmentTimeSlot(value),
    "Please choose an available time slot"
  ),
  name: trimmedString
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be 120 characters or less"),
  phone: trimmedString
    .min(7, "Phone number must be at least 7 digits")
    .max(20, "Phone number must be 20 characters or less")
    .regex(/^[+()\d\s-]+$/, "Phone number can only include digits, spaces, +, -, and brackets"),
  email: z.preprocess(
    emptyToUndefined,
    z.email("Enter a valid email address").max(160).optional()
  ),
  age: trimmedString
    .min(1, "Age is required")
    .regex(/^\d+$/, "Age must be a whole number")
    .transform(Number)
    .pipe(
      z
        .number()
        .int("Age must be a whole number")
        .min(0, "Age cannot be negative")
        .max(120, "Age must be 120 or less")
    ),
  reason: z.preprocess(
    emptyToUndefined,
    trimmedString.max(1000, "Reason must be 1000 characters or less").optional()
  ),
})

export type AppointmentRequestInput = z.infer<typeof appointmentRequestSchema>
