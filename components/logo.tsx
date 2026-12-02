import Link from "next/link"
import { Config } from "@/config"

import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand/mark"
import { cn } from "@/lib/utils"

/** Wordmark with a small claim-ticket glyph */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
    >
      <svg
        viewBox={MARK_VIEWBOX}
        className="h-[15px] w-[22px] text-primary"
        aria-hidden="true"
      >
        <path fill="currentColor" fillRule="evenodd" d={MARK_PATH} />
      </svg>
      <span className="text-[17px] leading-none font-semibold tracking-tight">
        {Config.title}
      </span>
    </Link>
  )
}
