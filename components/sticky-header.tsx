"use client"

import * as React from "react"

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

const getScrolled = () => window.scrollY > 0
const getServerScrolled = () => false

export function StickyHeader({ children }: { children: React.ReactNode }) {
  const scrolled = React.useSyncExternalStore(
    subscribe,
    getScrolled,
    getServerScrolled
  )

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="header-glass sticky top-0 z-40 border-b border-transparent transition-[border-color] duration-200 data-scrolled:border-border"
    >
      {children}
    </header>
  )
}
