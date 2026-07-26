"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import Link from "next/link"
import { ArrowRight, Lock, Mail } from "lucide-react"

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

import { loginAction, type LoginActionState } from "./actions"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" className="w-full" size="lg" disabled={pending}>
      {pending ? "Logging in..." : "Login"}
      {!pending && <ArrowRight className="h-4 w-4 ml-2" />}
    </Button>
  )
}

function describedBy(...ids: Array<string | false | undefined>) {
  const value = ids.filter(Boolean).join(" ")
  return value || undefined
}

export function LoginForm({
  redirectTo,
  registeredMessage,
}: {
  redirectTo: string
  registeredMessage?: string
}) {
  const initialState: LoginActionState = { status: "idle" }
  const [state, formAction] = useActionState(loginAction, initialState)
  const emailError = state.fieldErrors?.email?.trim()
  const passwordError = state.fieldErrors?.password?.trim()
  const registerHref = redirectTo
    ? `/register?redirect=${encodeURIComponent(redirectTo)}`
    : "/register"

  return (
    <Card className="border bg-card">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-semibold text-foreground">
          <h1>Welcome back</h1>
        </CardTitle>
        <CardDescription>Login to access your patient portal</CardDescription>
      </CardHeader>
      <CardContent>
        {registeredMessage && state.status === "idle" && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground"
          >
            {registeredMessage}
          </div>
        )}

        {state.message && (
          <div
            id="login-error-summary"
            role="alert"
            className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {state.message}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="redirectTo" value={redirectTo} />

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="your.email@example.com"
                autoComplete="email"
                className="pl-10"
                defaultValue={state.fields?.email ?? ""}
                aria-invalid={Boolean(state.fieldErrors?.email)}
                aria-describedby={describedBy(
                  state.message && "login-error-summary",
                  emailError && "email-error"
                )}
                required
              />
            </div>
            {emailError && (
              <p id="email-error" className="text-sm text-destructive">
                {emailError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                className="pl-10"
                aria-invalid={Boolean(state.fieldErrors?.password)}
                aria-describedby={describedBy(
                  state.message && "login-error-summary",
                  passwordError && "password-error"
                )}
                required
              />
            </div>
            {passwordError && (
              <p id="password-error" className="text-sm text-destructive">
                {passwordError}
              </p>
            )}
          </div>

          <SubmitButton />
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href={registerHref}
            className="font-medium text-primary transition-colors hover:text-primary/80"
          >
            Register now
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
