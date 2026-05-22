import type { User } from "@supabase/supabase-js"

import type { Tables } from "@/types/database"

export type PatientProfile = Pick<
  Tables<"patients">,
  "id" | "user_id" | "full_name" | "phone" | "email"
>

export type PortalUser = {
  userId: string | null
  patientId: string | null
  name: string
  email: string
  phone: string | null
  initials: string
  avatarUrl: string | null
}

function getStringMetadata(user: User | null, key: string) {
  const value = user?.user_metadata?.[key]
  return typeof value === "string" ? value : null
}

function getInitials(name: string, email: string) {
  const source = name.trim() || email.trim() || "Patient"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

export function getPortalUser(
  user: User | null,
  patient: PatientProfile | null
): PortalUser {
  const metadataName =
    getStringMetadata(user, "full_name") ??
    getStringMetadata(user, "name") ??
    getStringMetadata(user, "display_name")
  const metadataPhone = getStringMetadata(user, "phone")
  const avatarUrl =
    getStringMetadata(user, "avatar_url") ?? getStringMetadata(user, "picture")
  const email = patient?.email ?? user?.email ?? ""
  const name = patient?.full_name ?? metadataName ?? email.split("@")[0] ?? "Patient"

  return {
    userId: user?.id ?? null,
    patientId: patient?.id ?? null,
    name,
    email,
    phone: patient?.phone ?? metadataPhone,
    initials: getInitials(name, email),
    avatarUrl,
  }
}

export function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] || "Patient"
}
