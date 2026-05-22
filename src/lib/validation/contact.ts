import { z } from "zod"

const requiredText = (fieldName: string, maxLength: number) =>
  z
    .string()
    .trim()
    .min(1, `${fieldName} is required.`)
    .max(maxLength, `${fieldName} must be ${maxLength} characters or fewer.`)

export const contactFormSchema = z.object({
  name: requiredText("Full name", 120),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Enter a valid email address.")
    .max(254, "Email address must be 254 characters or fewer."),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .max(30, "Phone number must be 30 characters or fewer.")
    .regex(/^[0-9+()\-\s]+$/, "Enter a valid phone number."),
  subject: requiredText("Subject", 160),
  message: requiredText("Message", 2000),
})

export type ContactFormInput = z.infer<typeof contactFormSchema>
