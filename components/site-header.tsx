import { Logo } from "@/components/logo"
import { SiteNav } from "@/components/site-nav"
import { StickyHeader } from "@/components/sticky-header"
import { ThemeSwitcher } from "@/components/theme-switcher"

export function SiteHeader() {
  return (
    <StickyHeader>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1">
          <SiteNav />
          <ThemeSwitcher className="ml-1 sm:ml-2" />
        </nav>
      </div>
    </StickyHeader>
  )
}
