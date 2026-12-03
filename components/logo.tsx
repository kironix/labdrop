import Link from "next/link"
import { Config } from "@/config"

import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand/mark"
import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
    >
      <svg
        viewBox={MARK_VIEWBOX}
        className="size-5 text-primary"
        aria-hidden="true"
      >
        <path fill="currentColor" fillRule="evenodd" d={MARK_PATH} />
      </svg>
      <span className="text-[17px] leading-none font-semibold tracking-tight max-[359px]:sr-only">
        {Config.title}
      </span>
    </Link>
  )
}
