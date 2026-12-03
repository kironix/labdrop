import { Backdrop } from "@/components/backdrop"
import { CodeEntry } from "@/components/shared/receive/code-entry"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

import { DropComposer } from "./drop-composer"

const facts = [
  "Deleted after it is opened, or after 10 minutes, 1 hour or 24 hours",
  "Files are stored under random keys, never their own names",
  "Wrong codes are rate limited per network",
]

export function Home({ maxFileBytes }: { maxFileBytes?: number }) {
  return (
    <div className="relative isolate flex min-h-svh flex-col">
      <Backdrop />
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-12 pb-20 outline-none sm:px-6 lg:pt-20"
      >
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
          <div className="enter flex min-w-0 flex-col gap-10">
            <div className="flex flex-col gap-4">
              <h1 className="max-w-[20ch] font-display text-[32px] leading-[1.1] font-medium tracking-[-0.02em] text-balance sm:text-[44px]">
                Get it off the lab PC without signing in
              </h1>
              <p className="max-w-xl text-lg leading-7 text-muted-foreground">
                Drop a file, note or code. Open it on your phone with a 6-digit
                code or the QR. Once it&apos;s opened, or time runs out, it
                burns.
              </p>
            </div>
            <DropComposer maxFileBytes={maxFileBytes} />
          </div>

          <aside className="enter enter-delay-1 flex flex-col gap-8 lg:sticky lg:top-12 lg:pt-2">
            <section
              aria-labelledby="receive-heading"
              className="flex flex-col gap-4 border bg-card p-4 sm:p-6"
            >
              <div className="flex flex-col gap-1">
                <h2 id="receive-heading" className="text-base font-medium">
                  Got a code
                </h2>
                <p className="text-caption text-muted-foreground">
                  Type the 6 digits shown on the other screen
                </p>
              </div>
              <CodeEntry />
            </section>

            <ul className="flex flex-col gap-3 px-1">
              {facts.map((fact) => (
                <li
                  key={fact}
                  className="flex gap-3 text-caption leading-5 text-muted-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[7px] size-1.5 shrink-0 bg-primary"
                  />
                  {fact}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
