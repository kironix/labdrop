"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Option<T extends string | number> = { value: T; label: React.ReactNode }

/** Small radio group drawn as one row of buttons */
export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  options: readonly Option<T>[]
  label: string
  className?: string
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("bg-muted inline-flex border p-0.5", className)}
    >
      {options.map((option, index) => {
        const checked = option.value === value
        return (
          <button
            key={String(option.value)}
            ref={(el) => {
              refs.current[index] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, index)}
            className={cn(
              "focus-visible:ring-ring/50 h-8 flex-1 px-3 text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-2",
              checked
                ? "bg-card text-foreground ring-border shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
