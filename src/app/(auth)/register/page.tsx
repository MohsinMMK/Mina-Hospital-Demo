import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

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
    <div className="min-h-screen flex">
      {/* Left Side - Image */}
      <div className="hidden lg:flex flex-1 bg-[#0a0b0d] relative items-center justify-center p-12">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&q=80"
            alt="Healthcare"
            fill
            sizes="50vw"
            className="object-cover opacity-20"
          />
        </div>
        <div className="relative z-10 text-white text-center max-w-md">
          <h2 className="font-display text-3xl font-normal mb-4">
            Join Our Patient Community
          </h2>
          <p className="text-gray-300 mb-8">
            Create your account to access a world of healthcare convenience at your fingertips.
          </p>
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Easy online appointment booking</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Secure access to medical records</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Direct messaging with doctors</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0052ff] rounded-full flex items-center justify-center">
                <ArrowRight className="h-4 w-4" />
              </div>
              <span>Appointment reminders & notifications</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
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

          <RegisterForm redirectTo={redirectTo} />


        </div>
      </div>
    </div>
  )
}
