"use client"

import * as React from "react"
import { useMotionValueEvent, useScroll } from "motion/react"

import { cn } from "@/lib/utils"

export function StickyHeader({ children }: { children: React.ReactNode }) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = React.useState(false)

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8))

  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(
        "sticky top-0 z-40 border-b border-transparent bg-[var(--hero-glow)] transition-[background-color,border-color] duration-200",
        "data-scrolled:border-border data-scrolled:bg-background"
      )}
    >
      {children}
    </header>
  )
}
