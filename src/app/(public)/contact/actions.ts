"use server"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import { contactFormSchema } from "@/lib/validation/contact"

import type { ContactFormState } from "./form-state"

function getFormValue(formData: FormData, field: string) {
  const value = formData.get(field)
  return typeof value === "string" ? value : ""
}

export async function submitContactForm(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const parsed = contactFormSchema.safeParse({
    name: getFormValue(formData, "name"),
    email: getFormValue(formData, "email"),
    phone: getFormValue(formData, "phone"),
    subject: getFormValue(formData, "subject"),
    message: getFormValue(formData, "message"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Contact form is unavailable right now. Please call us or try again later.",
      fieldErrors: {},
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("contact_submissions").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message,
  })

  if (error) {
    console.error("Contact submission insert failed", {
      code: error.code,
      message: error.message,
    })

    return {
      status: "error",
      message:
        "We could not send your message right now. Please call us or try again later.",
      fieldErrors: {},
    }
  }

  return {
    status: "success",
    message: "Thank you. Your message has been sent successfully.",
    fieldErrors: {},
  }
}
