import Link from "next/link"
import type { TLimits } from "@/types"

import { Backdrop } from "@/components/backdrop"
import { RevealGroup, RevealItem } from "@/components/motion"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

import { DropComposer } from "./drop-composer"

const facts = [
  "Files are stored under random keys, never their own names",
  "Wrong codes are rate limited per network",
]

export function Home({ limits }: { limits: TLimits }) {
  return (
    <div className="relative isolate flex min-h-svh flex-col">
      <Backdrop />
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 pt-12 pb-20 outline-none sm:px-6 lg:pt-20"
      >
        <div className="enter flex min-w-0 flex-col gap-10">
          <div className="flex flex-col gap-4">
            <h1 className="max-w-[20ch] font-display text-[32px] leading-[1.1] font-medium tracking-[-0.02em] text-balance sm:text-[44px]">
              Get it off the lab PC without signing in
            </h1>
            <p className="max-w-xl text-lg leading-7 text-muted-foreground">
              Drop a file, note or code. Open it on your phone with a 6-digit
              PIN or the QR code. The PIN stops working after the last open or
              when time runs out.
            </p>
            <p className="text-sm text-muted-foreground">
              Have a code?{" "}
              <Link
                href="/r"
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                Open a drop
              </Link>
            </p>
          </div>
          <DropComposer limits={limits} />
          <RevealGroup className="flex flex-col gap-2 text-caption leading-5 text-muted-foreground sm:flex-row sm:gap-6">
            {facts.map((fact) => (
              <RevealItem key={fact}>{fact}</RevealItem>
            ))}
          </RevealGroup>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
