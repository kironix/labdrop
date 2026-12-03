"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const links = [
  {
    href: "/",
    label: "Send",
    match: (path: string) => path === "/" || path.startsWith("/sent"),
  },
  {
    href: "/r",
    label: "Receive",
    match: (path: string) => path.startsWith("/r"),
  },
]

export function SiteNav() {
  const pathname = usePathname()

  return (
    <>
      {links.map((link) => {
        const active = link.match(pathname)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "px-2 py-2 text-sm transition-colors hover:text-foreground sm:px-3",
              active ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </>
  )
}
