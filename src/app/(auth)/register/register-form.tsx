"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import Link from "next/link"
import { ArrowRight, Lock, Mail, Phone, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { registerAction, type RegisterActionState } from "./actions"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" className="w-full" size="lg" disabled={pending}>
      {pending ? "Creating account..." : "Create Account"}
      {!pending && <ArrowRight className="h-4 w-4 ml-2" />}
    </Button>
  )
}

function describedBy(...ids: Array<string | false | undefined>) {
  const value = ids.filter(Boolean).join(" ")
  return value || undefined
}

export function RegisterForm({ redirectTo }: { redirectTo: string }) {
  const initialState: RegisterActionState = { status: "idle" }
  const [state, formAction] = useActionState(registerAction, initialState)
  const fullNameError = state.fieldErrors?.fullName
  const phoneError = state.fieldErrors?.phone
  const emailError = state.fieldErrors?.email
  const passwordError = state.fieldErrors?.password
  const confirmPasswordError = state.fieldErrors?.confirmPassword
  const loginHref = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login"

  return (
    <Card className="border bg-card">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-semibold text-foreground">
          <h1>Create account</h1>
        </CardTitle>
        <CardDescription>Register to access the patient portal</CardDescription>
      </CardHeader>
      <CardContent>
        {state.message && (
          <div
            id="register-message"
            role={state.status === "success" ? "status" : "alert"}
            className={
              state.status === "success"
                ? "mb-4 rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground"
                : "mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            }
          >
            {state.message}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="redirectTo" value={redirectTo} />

          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                className="pl-10"
                defaultValue={state.fields?.fullName ?? ""}
                aria-invalid={Boolean(fullNameError)}
                aria-describedby={describedBy(
                  state.message && "register-message",
                  fullNameError && "fullName-error"
                )}
                required
              />
            </div>
            {fullNameError && (
              <p id="fullName-error" className="text-sm text-destructive">
                {fullNameError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                autoComplete="tel"
                className="pl-10"
                defaultValue={state.fields?.phone ?? ""}
                aria-invalid={Boolean(phoneError)}
                aria-describedby={describedBy(
                  state.message && "register-message",
                  phoneError && "phone-error"
                )}
                required
              />
            </div>
            {phoneError && (
              <p id="phone-error" className="text-sm text-destructive">
                {phoneError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="register-email"
                name="email"
                type="email"
                placeholder="your.email@example.com"
                autoComplete="email"
                className="pl-10"
                defaultValue={state.fields?.email ?? ""}
                aria-invalid={Boolean(emailError)}
                aria-describedby={describedBy(
                  state.message && "register-message",
                  emailError && "register-email-error"
                )}
                required
              />
            </div>
            {emailError && (
              <p id="register-email-error" className="text-sm text-destructive">
                {emailError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="register-password"
                name="password"
                type="password"
                placeholder="Create a strong password"
                autoComplete="new-password"
                className="pl-10"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={describedBy(
                  "password-help",
                  state.message && "register-message",
                  passwordError && "register-password-error"
                )}
                required
              />
            </div>
            <p id="password-help" className="text-xs text-gray-500">
              Must be at least 8 characters with uppercase, lowercase, and number
            </p>
            {passwordError && (
              <p id="register-password-error" className="text-sm text-destructive">
                {passwordError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                autoComplete="new-password"
                className="pl-10"
                aria-invalid={Boolean(confirmPasswordError)}
                aria-describedby={describedBy(
                  state.message && "register-message",
                  confirmPasswordError && "confirmPassword-error"
                )}
                required
              />
            </div>
            {confirmPasswordError && (
              <p id="confirmPassword-error" className="text-sm text-destructive">
                {confirmPasswordError}
              </p>
            )}
          </div>

          <SubmitButton />
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-medium text-primary transition-colors hover:text-primary/80"
          >
            Login
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
