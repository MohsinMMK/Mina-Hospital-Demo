"use server"

import { redirect } from "next/navigation"
import { ZodError } from "zod"

import { getSafeRedirectPath } from "@/lib/auth/redirect"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import { registerSchema } from "@/lib/validation/auth"

type RegisterField =
  | "fullName"
  | "phone"
  | "email"
  | "password"
  | "confirmPassword"

type RegisterFields = Partial<Record<RegisterField, string>>

export type RegisterActionState = {
  status: "idle" | "error" | "success"
  message?: string
  fields?: Partial<Record<"fullName" | "phone" | "email", string>>
  fieldErrors?: RegisterFields
}

function getFieldErrors(error: ZodError): RegisterFields {
  const fieldErrors: RegisterFields = {}

  for (const issue of error.issues) {
    const field = issue.path[0]

    if (
      typeof field === "string" &&
      ["fullName", "phone", "email", "password", "confirmPassword"].includes(field) &&
      !fieldErrors[field as RegisterField]
    ) {
      fieldErrors[field as RegisterField] = issue.message
    }
  }

  return fieldErrors
}

function getEmailRedirectTo() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL

  try {
    const baseUrl = siteUrl ? new URL(siteUrl) : new URL("http://localhost:3366")
    const redirectUrl = new URL("/login", baseUrl)
    redirectUrl.searchParams.set("registered", "1")
    return redirectUrl.toString()
  } catch {
    return "http://localhost:3366/login?registered=1"
  }
}

export async function registerAction(
  _previousState: RegisterActionState,
  formData: FormData
): Promise<RegisterActionState> {
  const rawInput = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
    redirectTo: String(formData.get("redirectTo") ?? ""),
  }

  const parsed = registerSchema.safeParse(rawInput)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check highlighted fields and try again.",
      fields: {
        fullName: rawInput.fullName,
        phone: rawInput.phone,
        email: rawInput.email,
      },
      fieldErrors: getFieldErrors(parsed.error),
    }
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Patient portal registration is not configured yet. Please contact hospital support.",
      fields: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
      },
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        role: "patient",
      },
      emailRedirectTo: getEmailRedirectTo(),
    },
  })

  if (error) {
    return {
      status: "error",
      message: "Unable to create account. Please review your details or contact hospital support.",
      fields: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
      },
    }
  }

  if (data.session) {
    redirect(getSafeRedirectPath(parsed.data.redirectTo))
  }

  return {
    status: "success",
    message: "Account created. Check your email to confirm your patient portal access.",
  }
}
