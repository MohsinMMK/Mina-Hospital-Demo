import { Metadata } from "next"

import { AdminSectionShell } from "../section-shell"

export const metadata: Metadata = {
  title: "Admin Blog",
  description: "Manage hospital blog content.",
}

export default function AdminBlogPage() {
  return (
    <AdminSectionShell
      title="Blog"
      description="Create and publish hospital content."
      details={[
        "Blog posts table is protected by admin RLS for writes.",
        "Published posts are readable publicly per Phase 1 policy.",
        "Future screen should validate/sanitize rich content before persistence.",
      ]}
    />
  )
}
