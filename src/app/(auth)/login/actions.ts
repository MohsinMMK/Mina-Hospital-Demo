"use server"

import { redirect } from "next/navigation"
import { ZodError } from "zod"

import { getSafeRedirectPath } from "@/lib/auth/redirect"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import { loginSchema } from "@/lib/validation/auth"

type LoginField = "email" | "password"

type LoginFields = Partial<Record<LoginField, string>>

export type LoginActionState = {
  status: "idle" | "error"
  message?: string
  fields?: Partial<Record<"email", string>>
  fieldErrors?: LoginFields
}

function getFieldErrors(error: ZodError): LoginFields {
  const fieldErrors: LoginFields = {}

  for (const issue of error.issues) {
    const field = issue.path[0]

    if (
      typeof field === "string" &&
      (field === "email" || field === "password") &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message
    }
  }

  return fieldErrors
}

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const rawInput = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    redirectTo: String(formData.get("redirectTo") ?? ""),
  }

  const parsed = loginSchema.safeParse(rawInput)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check highlighted fields and try again.",
      fields: { email: rawInput.email },
      fieldErrors: getFieldErrors(parsed.error),
    }
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Patient portal login is not configured yet. Please contact hospital support.",
      fields: { email: parsed.data.email },
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    return {
      status: "error",
      message: "Invalid email or password.",
      fields: { email: parsed.data.email },
      fieldErrors: {
        email: " ",
        password: " ",
      },
    }
  }

  redirect(getSafeRedirectPath(parsed.data.redirectTo))
}
