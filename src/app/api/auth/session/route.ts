import { NextResponse } from "next/server"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

const ALLOWED_ADMIN_ROLES = new Set(["super_admin", "admin"])

/**
 * GET /api/auth/session
 *
 * Internal proxy endpoint that validates the current session against Supabase.
 * Called by middleware to avoid running Supabase SDK directly in the Edge Runtime.
 *
 * Returns:
 *   - hasSession: whether a valid authenticated session exists
 *   - isAdmin:    whether the authenticated user has an admin role
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ hasSession: false, isAdmin: false })
  }

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ hasSession: false, isAdmin: false })
  }

  // Check admin role
  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id, role")
    .eq("user_id", user.id)
    .maybeSingle()

  const isAdmin = !!adminUser && ALLOWED_ADMIN_ROLES.has(adminUser.role)

  return NextResponse.json({
    hasSession: true,
    isAdmin,
  })
}
