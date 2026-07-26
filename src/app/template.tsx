import type { ReactNode } from "react"

import { RouteMotion } from "@/components/motion/route-motion"

export default function Template({ children }: { children: ReactNode }) {
  return <RouteMotion>{children}</RouteMotion>
}
