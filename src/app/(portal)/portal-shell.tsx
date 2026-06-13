"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Calendar,
  FileText,
  CreditCard,
  MessageSquare,
  User,
  LogOut,
  Menu,
  Bell,
  ChevronRight,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { PortalUser } from "@/lib/portal/user"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Appointments", href: "/appointments", icon: Calendar },
  { name: "Medical Records", href: "/medical-records", icon: FileText },
  { name: "Billing", href: "/billing", icon: CreditCard },
  { name: "Messages", href: "/messages", icon: MessageSquare },
  { name: "Profile", href: "/profile", icon: User },
]

type PortalShellProps = {
  children: React.ReactNode
  portalUser: PortalUser
  logoutAction: () => Promise<void>
}

function isActiveRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function UserAvatar({ portalUser, className }: { portalUser: PortalUser; className?: string }) {
  return (
    <Avatar className={className}>
      {portalUser.avatarUrl ? <AvatarImage src={portalUser.avatarUrl} alt="" /> : null}
      <AvatarFallback className="bg-[#0a0b0d] text-white">
        {portalUser.initials}
      </AvatarFallback>
    </Avatar>
  )
}

function Sidebar({
  className,
  portalUser,
  logoutAction,
}: {
  className?: string
  portalUser: PortalUser
  logoutAction: () => Promise<void>
}) {
  const pathname = usePathname()

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="border-b p-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-3xl bg-[#0a0b0d]">
            <span className="text-xl font-bold text-white">M</span>
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-[#0a0b0d]">
              MINA Hospitals
            </h1>
            <p className="text-xs text-muted-foreground">Patient Portal</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4" aria-label="Patient portal navigation">
        {navigation.map((item) => {
          const isActive = isActiveRoute(pathname, item.href)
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
          <UserAvatar portalUser={portalUser} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{portalUser.name}</p>
            {portalUser.email ? (
              <p className="truncate text-xs text-muted-foreground">{portalUser.email}</p>
            ) : (
              <p className="truncate text-xs text-muted-foreground">Patient account</p>
            )}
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

export function PortalShell({ children, portalUser, logoutAction }: PortalShellProps) {
  const pathname = usePathname()
  const currentPage = navigation.find((item) => isActiveRoute(pathname, item.href))

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed bottom-0 left-0 top-0 hidden w-64 border-r bg-white lg:block">
        <Sidebar portalUser={portalUser} logoutAction={logoutAction} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 border-b bg-white">
          <div className="flex h-16 items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <Sheet>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon" aria-label="Open navigation menu">
                    <Menu className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                  <Sidebar portalUser={portalUser} logoutAction={logoutAction} />
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-2 text-sm">
                <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">
                  Portal
                </Link>
                <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <span className="font-medium">{currentPage?.name || "Dashboard"}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                <Bell className="h-5 w-5" aria-hidden="true" />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-secondary0" />
              </Button>
              <UserAvatar portalUser={portalUser} className="h-8 w-8 lg:hidden" />
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
