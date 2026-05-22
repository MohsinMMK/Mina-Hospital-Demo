export type ContactFormField = "name" | "email" | "phone" | "subject" | "message"

export type ContactFormState = {
  status: "idle" | "success" | "error"
  message: string
  fieldErrors: Partial<Record<ContactFormField, string[]>>
}

export const initialContactFormState: ContactFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
}
