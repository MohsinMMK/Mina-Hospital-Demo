"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  UserCog,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Menu,
  Bell,
  ChevronRight,
} from "lucide-react"

import { logoutAction } from "@/lib/actions/auth"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

type AdminProfile = {
  displayName: string
  email: string
  initials: string
  roleLabel: string
}

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Doctors", href: "/admin/doctors", icon: UserCog },
  { name: "Appointments", href: "/admin/appointments", icon: Calendar },
  { name: "Patients", href: "/admin/patients", icon: Users },
  { name: "Blog", href: "/admin/blog", icon: FileText },
  { name: "Settings", href: "/admin/settings", icon: Settings },
]

function Sidebar({
  admin,
  className,
}: {
  admin: AdminProfile
  className?: string
}) {
  const pathname = usePathname()

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="border-b p-6">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-3xl bg-[#0a0b0d]">
            <span className="text-xl font-bold text-white">M</span>
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-[#0a0b0d]">
              MINA Hospitals
            </h1>
            <p className="text-xs text-muted-foreground">Admin Panel</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4" aria-label="Admin navigation">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href))

          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#0a0b0d] text-white"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="border-t p-4">
        <div className="flex items-center gap-3 px-4 py-3">
          <Avatar>
            <AvatarFallback className="bg-[#0a0b0d] text-white">
              {admin.initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{admin.displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
            <Badge variant="secondary" className="mt-1 text-xs">
              {admin.roleLabel}
            </Badge>
          </div>
        </div>
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start text-primary hover:bg-secondary hover:text-primary"
          >
            <LogOut className="mr-3 h-5 w-5" aria-hidden="true" />
            Logout
          </Button>
        </form>
      </div>
    </div>
  )
}

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminProfile
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const currentPage = navigation.find(
    (item) =>
      pathname === item.href ||
      (item.href !== "/admin" && pathname.startsWith(item.href))
  )

  return (
    <div className="min-h-screen bg-gray-100">
      <aside className="fixed bottom-0 left-0 top-0 hidden w-64 border-r bg-white lg:block">
        <Sidebar admin={admin} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 border-b bg-white shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <Sheet>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon" aria-label="Open admin navigation">
                    <Menu className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
                  <Sidebar admin={admin} />
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-2 text-sm">
                <Link href="/admin" className="text-muted-foreground hover:text-foreground">
                  Admin
                </Link>
                {currentPage && currentPage.href !== "/admin" && (
                  <>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <span className="font-medium">{currentPage.name}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <Bell className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/" target="_blank" rel="noreferrer">
                  View Site
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
