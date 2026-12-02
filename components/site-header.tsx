import Link from "next/link"

import { Logo } from "@/components/logo"
import { ThemeSwitcher } from "@/components/theme-switcher"

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className="px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Send
          </Link>
          <Link
            href="/r"
            className="px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Receive
          </Link>
          <ThemeSwitcher className="ml-2" />
        </nav>
      </div>
    </header>
  )
}
