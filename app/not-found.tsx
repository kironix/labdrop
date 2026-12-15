import type { Metadata } from "next"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { PageShell } from "@/components/page-shell"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <PageShell className="flex max-w-md flex-col justify-center lg:pt-12">
      <div className="enter flex flex-col items-center gap-8 text-center sm:-mt-16">
        <div aria-hidden="true" className="flex gap-2">
          {"404".split("").map((digit, index) => (
            <span
              key={index}
              className="grid h-20 w-16 place-items-center border bg-card font-display text-4xl font-medium text-accent-ink sm:h-24 sm:w-20 sm:text-5xl"
            >
              {digit}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-medium">
            <span className="sr-only">404 — </span>Page not found
          </h1>
          <p className="text-balance text-muted-foreground">
            Check the link or enter your 6‑digit code to open a drop.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/r" className={cn(buttonVariants(), "h-11 px-5 text-sm")}>
            Enter code
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 px-5 text-sm"
            )}
          >
            Back to home
          </Link>
        </div>
      </div>
    </PageShell>
  )
}
