"use client"

import * as React from "react"
import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface FilterOption {
  value: string
  label: string
  count?: number
}

export interface FilterConfig {
  id: string
  label: string
  icon?: React.ReactNode
  options: FilterOption[]
  placeholder?: string
}

interface FilterBarProps {
  filters: FilterConfig[]
  values: Record<string, string>
  onFilterChange: (filterId: string, value: string) => void
  onClearAll: () => void
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  showSearch?: boolean
  resultsCount?: number
  resultsLabel?: string
  className?: string
}

export function FilterBar({
  filters,
  values,
  onFilterChange,
  onClearAll,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  showSearch = true,
  resultsCount,
  resultsLabel = "results",
  className,
}: FilterBarProps) {
  // Get active filters (non-empty values that aren't 'all')
  const activeFilters = Object.entries(values).filter(
    ([, value]) => value && value !== "all"
  )

  const hasActiveFilters = activeFilters.length > 0 || searchValue.length > 0

  return (
    <div className={cn("space-y-4", className)}>
      {/* Main Filter Row */}
      <div className="rounded-2xl border bg-card p-4">
        <div className="flex flex-col gap-4">
          {/* Search + Filters Row */}
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Input */}
            {showSearch && onSearchChange && (
              <div className="relative flex-1 min-w-0 lg:max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-11 bg-background pl-10 pr-10"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap gap-2 flex-1">
              {filters.map((filter) => (
                <Select
                  key={filter.id}
                  value={values[filter.id] || "all"}
                  onValueChange={(value) => onFilterChange(filter.id, value)}
                >
                  <SelectTrigger className="h-11 min-w-[140px] max-w-[200px] bg-background">
                    <div className="flex items-center gap-2">
                      {filter.icon && (
                        <span className="text-muted-foreground">{filter.icon}</span>
                      )}
                      <SelectValue placeholder={filter.placeholder || filter.label} />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      <span className="flex items-center justify-between w-full">
                        All {filter.label}
                      </span>
                    </SelectItem>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center justify-between w-full gap-2">
                          {option.label}
                          {option.count !== undefined && (
                            <span className="text-xs text-muted-foreground">
                              ({option.count})
                            </span>
                          )}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}

              {/* Clear All Button */}
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearAll}
                  className="h-11 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              )}
            </div>
          </div>

          {/* Active Filters Pills + Results Count */}
          {(hasActiveFilters || resultsCount !== undefined) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
              {/* Active Filter Pills */}
              {activeFilters.map(([filterId, value]) => {
                const filter = filters.find((f) => f.id === filterId)
                const option = filter?.options.find((o) => o.value === value)
                if (!filter || !option) return null

                return (
                  <Button
                    key={filterId}
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    onClick={() => onFilterChange(filterId, "all")}
                    aria-label={`Remove ${filter.label} filter: ${option.label}`}
                  >
                    <span className="font-medium">{filter.label}:</span>
                    <span>{option.label}</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </Button>
                )
              })}

              {/* Search Pill */}
              {searchValue && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-8 px-3 text-xs"
                  onClick={() => onSearchChange?.("")}
                  aria-label={`Remove search filter: ${searchValue}`}
                >
                  <span className="font-medium">Search:</span>
                  <span>&quot;{searchValue}&quot;</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </Button>
              )}

              {/* Results Count */}
              {resultsCount !== undefined && (
                <span className="ml-auto text-sm text-muted-foreground">
                  {resultsCount} {resultsLabel}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
