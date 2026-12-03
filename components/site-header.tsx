import Link from "next/link"

import { Logo } from "@/components/logo"
import { StickyHeader } from "@/components/sticky-header"
import { ThemeSwitcher } from "@/components/theme-switcher"

export function SiteHeader() {
  return (
    <StickyHeader>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className="px-2 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:px-3"
          >
            Send
          </Link>
          <Link
            href="/r"
            className="px-2 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:px-3"
          >
            Receive
          </Link>
          <ThemeSwitcher className="ml-1 sm:ml-2" />
        </nav>
      </div>
    </StickyHeader>
  )
}
