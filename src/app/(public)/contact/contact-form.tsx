"use client"

import { useActionState, useEffect, useRef } from "react"
import { useFormStatus } from "react-dom"
import { Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import { submitContactForm } from "./actions"
import {
  initialContactFormState,
  type ContactFormField,
  type ContactFormState,
} from "./form-state"

const fields: Array<{ name: ContactFormField; label: string }> = [
  { name: "name", label: "Full Name" },
  { name: "phone", label: "Phone Number" },
  { name: "email", label: "Email Address" },
  { name: "subject", label: "Subject" },
  { name: "message", label: "Message" },
]

function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) {
    return null
  }

  return (
    <p id={id} className="text-sm text-primary">
      {errors[0]}
    </p>
  )
}

function ErrorSummary({ state }: { state: ContactFormState }) {
  const fieldErrors = fields.filter(
    (field) => state.fieldErrors[field.name]?.length
  )

  if (state.status !== "error" || !state.message) {
    return null
  }

  return (
    <div
      className="rounded-3xl border border-border bg-secondary p-4 text-sm text-foreground"
      role="alert"
    >
      <p className="font-medium">{state.message}</p>
      {fieldErrors.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {fieldErrors.map((field) => (
            <li key={field.name}>
              <a className="underline" href={`#${field.name}`}>
                {field.label}: {state.fieldErrors[field.name]?.[0]}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <>
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
        <Send className="h-4 w-4 mr-2" aria-hidden="true" />
        {pending ? "Sending..." : "Send Message"}
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {pending ? "Sending message" : ""}
      </span>
    </>
  )
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction] = useActionState(
    submitContactForm,
    initialContactFormState
  )

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset()
    }
  }, [state.status])

  const getFieldError = (field: ContactFormField) => state.fieldErrors[field]
  const getDescribedBy = (field: ContactFormField) =>
    getFieldError(field)?.length ? `${field}-error` : undefined

  return (
    <form ref={formRef} action={formAction} className="space-y-6" noValidate>
      <ErrorSummary state={state} />

      {state.status === "success" && state.message ? (
        <div
          className="rounded-3xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
          role="status"
          aria-live="polite"
        >
          {state.message}
        </div>
      ) : null}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            required
            aria-invalid={Boolean(getFieldError("name")?.length)}
            aria-describedby={getDescribedBy("name")}
          />
          <FieldError id="name-error" errors={getFieldError("name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Your phone number"
            required
            aria-invalid={Boolean(getFieldError("phone")?.length)}
            aria-describedby={getDescribedBy("phone")}
          />
          <FieldError id="phone-error" errors={getFieldError("phone")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address *</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="your.email@example.com"
          required
          aria-invalid={Boolean(getFieldError("email")?.length)}
          aria-describedby={getDescribedBy("email")}
        />
        <FieldError id="email-error" errors={getFieldError("email")} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subject">Subject *</Label>
        <Input
          id="subject"
          name="subject"
          placeholder="How can we help you?"
          required
          aria-invalid={Boolean(getFieldError("subject")?.length)}
          aria-describedby={getDescribedBy("subject")}
        />
        <FieldError id="subject-error" errors={getFieldError("subject")} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          name="message"
          placeholder="Please describe your inquiry in detail..."
          rows={5}
          required
          aria-invalid={Boolean(getFieldError("message")?.length)}
          aria-describedby={getDescribedBy("message")}
        />
        <FieldError id="message-error" errors={getFieldError("message")} />
      </div>

      <SubmitButton />
    </form>
  )
}
