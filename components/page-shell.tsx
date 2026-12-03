import { cn } from "@/lib/utils"
import { Backdrop } from "@/components/backdrop"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export function PageShell({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="relative isolate flex min-h-svh flex-col">
      <Backdrop />
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full max-w-3xl flex-1 px-4 pt-12 pb-20 outline-none sm:px-6 lg:pt-16",
          className
        )}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
