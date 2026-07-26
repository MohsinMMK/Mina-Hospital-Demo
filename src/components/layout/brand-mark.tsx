import Link from "next/link"

import { cn } from "@/lib/utils"

type BrandMarkProps = {
  href?: string
  context?: string
  className?: string
  size?: "default" | "large"
}

export function BrandMark({
  href = "/",
  context = "Super & Multi Speciality",
  className,
  size = "default",
}: BrandMarkProps) {
  const large = size === "large"

  return (
    <Link
      href={href}
      aria-label={`MINA Hospitals${context ? ` — ${context}` : ""}`}
      className={cn("inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground",
          large ? "h-12 w-12 text-xl" : "h-10 w-10 text-lg",
        )}
      >
        M
      </span>
      <span className="min-w-0 text-left leading-tight">
        <span className={cn("block truncate font-semibold tracking-tight text-primary", large ? "text-xl" : "text-base sm:text-lg")}>
          MINA Hospitals
        </span>
        {context ? (
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {context}
          </span>
        ) : null}
      </span>
    </Link>
  )
}
