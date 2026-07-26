"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, X, Stethoscope } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getPublicServices, getServiceCategories } from "@/lib/data/services"

const services = getPublicServices()
const categories = getServiceCategories(services)

export default function ServicesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  // Filter services
  const filteredServices = useMemo(() => {
    return services.filter(service => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesName = service.name.toLowerCase().includes(query)
        const matchesDescription = service.description.toLowerCase().includes(query)
        const matchesFeatures = service.features.some(f => f.toLowerCase().includes(query))
        if (!matchesName && !matchesDescription && !matchesFeatures) return false
      }

      // Category filter
      if (selectedCategory !== "all" && service.category !== selectedCategory) {
        return false
      }

      return true
    })
  }, [searchQuery, selectedCategory])

  const hasActiveFilters = searchQuery.length > 0 || selectedCategory !== "all"

  const handleClearAll = () => {
    setSearchQuery("")
    setSelectedCategory("all")
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-foreground">
        <div className="container-page">
          <div className="max-w-3xl">
            <span className="text-white/70 font-semibold text-sm uppercase tracking-wider">
              Our Services
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-normal text-white mt-3 mb-6">
              Comprehensive Healthcare Under One Roof
            </h1>
            <p className="text-white/70 text-lg">
              From routine checkups to complex surgeries, our 20+ specialized departments
              offer world-class medical care with state-of-the-art facilities.
            </p>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-6 bg-muted sticky top-16 md:top-[104px] z-40 border-b">
        <div className="container-page">
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex flex-col gap-4">
              {/* Search + Filters Row */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Search Input */}
                <div className="relative flex-1 min-w-0 sm:max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search services..."
                    aria-label="Search services"
                    className="h-11 bg-background pl-10 pr-10"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear service search"
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Category Filter */}
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-11 w-full bg-background sm:w-[180px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category} ({services.filter(s => s.category === category).length})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Clear All */}
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearAll}
                    className="h-11 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Clear All
                  </Button>
                )}
              </div>

              {/* Active Filters + Results */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                  {selectedCategory !== "all" && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-8 px-3 text-xs"
                      onClick={() => setSelectedCategory("all")}
                      aria-label={`Remove category filter: ${selectedCategory}`}
                    >
                      <span className="font-medium">Category:</span>
                      <span>{selectedCategory}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </Button>
                  )}
                  {searchQuery && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-8 px-3 text-xs"
                      onClick={() => setSearchQuery("")}
                      aria-label={`Remove search filter: ${searchQuery}`}
                    >
                      <span className="font-medium">Search:</span>
                      <span>&quot;{searchQuery}&quot;</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </Button>
                  )}
                  <span className="ml-auto text-sm text-muted-foreground">
                    {filteredServices.length} services found
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12">
        <div className="container-page">
          {filteredServices.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <Link 
                  key={service.name} 
                  href={service.specialty 
                    ? `/doctors?specialty=${encodeURIComponent(service.specialty)}` 
                    : service.href
                  }
                >
                  <Card className="group h-full cursor-pointer transition-colors duration-200 hover:border-primary/30 hover:bg-primary/5">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          <service.icon className="h-7 w-7" aria-hidden="true" />
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {service.category}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-xl text-primary mb-2 group-hover:text-primary transition-colors">
                        {service.name}
                      </h3>
                      <p className="mb-4 text-sm text-muted-foreground">{service.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {service.features.map((feature) => (
                          <span
                            key={feature}
                            className="rounded-full bg-secondary px-2 py-1 text-xs text-secondary-foreground"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Stethoscope className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No services found</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or search query</p>
              <Button variant="outline" onClick={handleClearAll}>
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted">
        <div className="container-page text-center">
          <h2 className="font-display text-3xl md:text-4xl font-normal text-foreground mb-6">
            Need Help Choosing a Service?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            Our team is here to guide you to the right specialist. Book a general
            consultation or contact us for assistance.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/book-appointment">Book Appointment</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
