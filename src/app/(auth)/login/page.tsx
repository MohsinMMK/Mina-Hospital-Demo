import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { siteConfig } from "@/config/site"
import { getSafeRedirectPath } from "@/lib/auth/redirect"

import { LoginForm } from "./login-form"

export const metadata: Metadata = {
  title: "Login",
  description: `Login to your ${siteConfig.shortName} patient portal to manage appointments, view medical records, and more.`,
}

type LoginPageProps = {
  searchParams?: Promise<{
    redirect?: string
    registered?: string
  }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = searchParams ? await searchParams : undefined
  const redirectTo = getSafeRedirectPath(params?.redirect)
  const registeredMessage =
    params?.registered === "1"
      ? "Registration started. Check your email to confirm your account, then log in."
      : undefined

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#0a0b0d] rounded-3xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">M</span>
              </div>
              <div className="text-left">
                <h1 className="font-display text-xl font-normal text-[#0a0b0d]">
                  MINA Hospitals
                </h1>
                <p className="text-xs text-muted-foreground">Patient Portal</p>
              </div>
            </Link>
          </div>

          <LoginForm redirectTo={redirectTo} registeredMessage={registeredMessage} />


        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:flex flex-1 bg-[#0a0b0d] relative items-center justify-center p-12">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80"
            alt="Healthcare"
            fill
            sizes="50vw"
            className="object-cover opacity-20"
          />
        </div>
        <div className="relative z-10 text-white text-center max-w-md">
          <h2 className="font-display text-3xl font-normal mb-4">
            Your Health, Our Priority
          </h2>
          <p className="text-gray-300 mb-8">
            Access your medical records, book appointments, and manage your healthcare
            journey all in one place.
          </p>
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Book appointments online</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>View medical records & reports</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Message your doctors securely</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Manage bills & payments</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
