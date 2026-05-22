import { AdminShell } from "./admin-shell"
import { requireAdmin } from "@/lib/data/admin"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const admin = await requireAdmin()

  return (
    <AdminShell
      admin={{
        displayName: admin.displayName,
        email: admin.email,
        initials: admin.initials,
        roleLabel: admin.roleLabel,
      }}
    >
      {children}
    </AdminShell>
  )
}
