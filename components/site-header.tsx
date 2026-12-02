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
            className="text-muted-foreground hover:text-foreground px-3 py-2 text-sm transition-colors"
          >
            Send
          </Link>
          <Link
            href="/r"
            className="text-muted-foreground hover:text-foreground px-3 py-2 text-sm transition-colors"
          >
            Receive
          </Link>
          <ThemeSwitcher className="ml-2" />
        </nav>
      </div>
    </header>
  )
}
