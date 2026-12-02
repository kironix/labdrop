"use client"

import * as React from "react"
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp"

import { cn } from "@/lib/utils"

/*
 * The PIN is always shown in split digit cells, 3 + 3, whether it is
 * printed on the ticket or typed in on the receiving device.
 */

const cellSize = {
  sm: "h-9 w-7 text-[15px]",
  md: "h-12 w-10 text-xl",
  lg: "h-16 w-12 text-[28px] sm:h-[72px] sm:w-14 sm:text-[32px]",
} as const

type PinSize = keyof typeof cellSize

function Cell({
  size,
  className,
  children,
}: {
  size: PinSize
  className?: string
  children?: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "bg-card font-display flex items-center justify-center border font-medium tabular-nums",
        cellSize[size],
        className
      )}
    >
      {children}
    </span>
  )
}

function Groups({
  size,
  render,
}: {
  size: PinSize
  render: (index: number) => React.ReactNode
}) {
  const gap = size === "lg" ? "gap-1.5 sm:gap-2" : "gap-1"

  return (
    <span className={cn("flex items-center", size === "sm" ? "gap-2" : "gap-3 sm:gap-4")}>
      {[0, 3].map((start) => (
        <span key={start} className={cn("flex", gap)}>
          {[0, 1, 2].map((i) => render(start + i))}
        </span>
      ))}
    </span>
  )
}

export function PinDisplay({
  code,
  size = "lg",
  className,
}: {
  code: string
  size?: PinSize
  className?: string
}) {
  return (
    <span
      className={cn("inline-flex", className)}
      aria-label={`Code ${code.split("").join(" ")}`}
      role="img"
    >
      <Groups
        size={size}
        render={(i) => (
          <Cell key={i} size={size}>
            {code[i]}
          </Cell>
        )}
      />
    </span>
  )
}

function InputCell({ index, size }: { index: number; size: PinSize }) {
  const ctx = React.useContext(OTPInputContext)
  const slot = ctx.slots[index]

  return (
    <Cell
      size={size}
      className={cn(
        "relative transition-colors",
        slot?.isActive && "border-primary ring-primary/25 z-10 ring-2"
      )}
    >
      {slot?.char}
      {slot?.hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="animate-caret-blink bg-foreground h-1/2 w-px" />
        </span>
      )}
    </Cell>
  )
}

export function PinInput({
  value,
  onChange,
  onComplete,
  size = "md",
  autoFocus,
  disabled,
  id,
  invalid,
}: {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  size?: PinSize
  autoFocus?: boolean
  disabled?: boolean
  id?: string
  invalid?: boolean
}) {
  return (
    <OTPInput
      id={id}
      maxLength={6}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus={autoFocus}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      containerClassName="flex items-center has-disabled:opacity-50"
      render={() => (
        <Groups size={size} render={(i) => <InputCell key={i} index={i} size={size} />} />
      )}
    />
  )
}
