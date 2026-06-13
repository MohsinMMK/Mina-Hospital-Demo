"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Phone, Clock, MapPin } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { siteConfig } from "@/config/site"

const navigation = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  {
    name: "Services",
    href: "/services",
    children: [
      { name: "All Services", href: "/services" },
      { name: "Cardiology", href: "/services/cardiology" },
      { name: "Orthopedics", href: "/services/orthopedics" },
      { name: "Obstetrics & Gynecology", href: "/services/obstetrics-gynecology" },
      { name: "Pediatrics", href: "/services/pediatrics" },
      { name: "General Medicine", href: "/services/general-medicine" },
      { name: "General Surgery", href: "/services/general-surgery" },
    ],
  },
  { name: "Doctors", href: "/doctors" },
  { name: "Locations", href: "/locations" },
  { name: "Contact", href: "/contact" },
]

export function Header() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = React.useState(false)
  const [isScrolled, setIsScrolled] = React.useState(false)

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-xl">
      <div className="hidden border-b border-border bg-white md:block">
        <div className="container-page flex h-10 items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-6">
            <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-primary">
              <Phone className="h-4 w-4" />
              {siteConfig.contact.phone}
            </a>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Emergency 24/7
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Mehdipatnam & Attapur
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/emergency" className="blue-link">Emergency Services</Link>
            <Link href="/login" className="hover:text-primary">Patient Portal</Link>
          </div>
        </div>
      </div>

      <nav className={cn("border-b border-border transition-shadow duration-300", isScrolled && "shadow-[0_4px_12px_rgba(0,0,0,0.04)]")}>
        <div className="container-page">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-3" aria-label="MINA Hospitals home">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white">M</div>
              <div className="leading-tight">
                <p className="text-base font-semibold tracking-tight text-primary sm:text-lg">MINA Hospitals</p>
                <p className="hidden text-xs text-muted-foreground sm:block">Super & Multi Speciality</p>
              </div>
            </Link>

            <div className="hidden items-center gap-1 lg:flex">
              {navigation.map((item) => (
                <div key={item.name} className="group relative">
                  <Link
                    href={item.href}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary",
                      pathname === item.href && "bg-secondary text-primary"
                    )}
                  >
                    {item.name}
                  </Link>
                  {item.children && (
                    <div className="invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
                      <div className="min-w-[240px] rounded-3xl border border-border bg-white p-2 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                        {item.children.map((child) => (
                          <Link
                            key={child.name}
                            href={child.href}
                            className="block rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <Button variant="secondary" size="sm" className="hidden sm:flex" asChild>
                <a href={`tel:${siteConfig.contact.emergencyPhone.replace(/\s/g, "")}`}>
                  <Phone className="h-4 w-4" />
                  Emergency
                </a>
              </Button>
              <Button size="sm" className="hidden md:flex" asChild>
                <Link href="/book-appointment">Book Appointment</Link>
              </Button>

              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon" aria-label="Toggle menu">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[320px] bg-white sm:w-[400px]">
                  <SheetTitle className="text-left text-2xl font-normal tracking-tight">Menu</SheetTitle>
                  <div className="mt-8 flex flex-col gap-2">
                    {navigation.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "rounded-full px-4 py-3 text-base font-medium transition-colors",
                          pathname === item.href ? "bg-secondary text-primary" : "text-foreground hover:bg-secondary hover:text-primary"
                        )}
                      >
                        {item.name}
                      </Link>
                    ))}
                    <div className="mt-4 space-y-3 border-t border-border pt-4">
                      <Button className="w-full" asChild>
                        <Link href="/book-appointment" onClick={() => setIsOpen(false)}>Book Appointment</Link>
                      </Button>
                      <Button variant="secondary" className="w-full" asChild>
                        <a href={`tel:${siteConfig.contact.emergencyPhone.replace(/\s/g, "")}`}>
                          <Phone className="h-4 w-4" />
                          {siteConfig.contact.emergencyPhone}
                        </a>
                      </Button>
                      <Button variant="outline" className="w-full" asChild>
                        <Link href="/login" onClick={() => setIsOpen(false)}>Patient Portal</Link>
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
