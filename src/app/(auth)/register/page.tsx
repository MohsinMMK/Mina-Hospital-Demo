import { Metadata } from "next"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { BrandMark } from "@/components/layout/brand-mark"
import { siteConfig } from "@/config/site"
import { getSafeRedirectPath } from "@/lib/auth/redirect"

import { RegisterForm } from "./register-form"

export const metadata: Metadata = {
  title: "Register",
  description: `Create your ${siteConfig.shortName} patient portal account to manage appointments, view medical records, and more.`,
}

type RegisterPageProps = {
  searchParams?: Promise<{
    redirect?: string
  }>
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = searchParams ? await searchParams : undefined
  const redirectTo = getSafeRedirectPath(params?.redirect)

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Left Side - Image */}
      <div className="relative hidden flex-1 items-center justify-center overflow-hidden bg-foreground p-12 lg:flex">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&q=80"
            alt="MINA clinician speaking with a patient"
            fill
            loading="eager"
            sizes="50vw"
            className="object-cover opacity-20"
          />
        </div>
        <div className="relative z-10 text-white text-center max-w-md">
          <h2 className="font-display text-3xl font-normal mb-4">
            Care access that starts with you.
          </h2>
          <p className="text-gray-300 mb-8">
            Create your secure MINA account for appointments, records, messages, and reminders.
          </p>
          <div className="space-y-4 text-left">
            {["Easy online appointment booking", "Secure access to medical records", "Direct messaging with doctors", "Appointment reminders and notifications"].map((benefit) => (
              <div key={benefit} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <BrandMark size="large" context="Patient Portal" className="mb-6" />
          </div>

          <RegisterForm redirectTo={redirectTo} />


        </div>
      </div>
    </div>
  )
}
