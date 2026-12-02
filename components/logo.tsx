import Link from "next/link"

import { Config } from "@/config"

import { cn } from "@/lib/utils"

/** Wordmark with a small claim-ticket glyph */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "focus-visible:ring-ring/50 inline-flex items-center gap-2 outline-none focus-visible:ring-2",
        className
      )}
    >
      <svg
        viewBox="0 0 20 14"
        className="text-primary h-3.5 w-5"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0 0h20v5a2 2 0 0 0 0 4v5H0V9a2 2 0 0 0 0-4V0Zm13 2v1h1V2h-1Zm0 3v1h1V5h-1Zm0 3v1h1V8h-1Zm0 3v1h1v-1h-1Z"
        />
      </svg>
      <span className="text-[17px] leading-none font-semibold tracking-tight">
        {Config.title}
      </span>
    </Link>
  )
}
