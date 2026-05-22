import type { ReactNode } from "react"
import { redirect } from "next/navigation"

import { logoutAction } from "@/lib/actions/auth"
import { getPortalUser, type PatientProfile } from "@/lib/portal/user"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

import { PortalShell } from "./portal-shell"

export const dynamic = "force-dynamic"

export default async function PortalLayout({
  children,
}: {
  children: ReactNode
}) {
  if (!isSupabaseConfigured()) {
    return (
      <PortalShell portalUser={getPortalUser(null, null)} logoutAction={logoutAction}>
        {children}
      </PortalShell>
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: patient } = await supabase
    .from("patients")
    .select("id, user_id, full_name, phone, email")
    .eq("user_id", user.id)
    .maybeSingle()

  return (
    <PortalShell
      portalUser={getPortalUser(user, patient as PatientProfile | null)}
      logoutAction={logoutAction}
    >
      {children}
    </PortalShell>
  )
}
