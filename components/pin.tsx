"use client"

import * as React from "react"
import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp"

import { cn } from "@/lib/utils"

const cellSize = {
  sm: "h-9 w-7 text-[15px]",
  md: "h-12 w-10 text-xl",
  lg: "h-12 w-8 text-2xl min-[440px]:h-16 min-[440px]:w-12 min-[440px]:text-[28px] sm:h-[72px] sm:w-14 sm:text-[32px]",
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
        "flex items-center justify-center border bg-card font-display font-medium tabular-nums",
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
  const gap = size === "lg" ? "gap-1 min-[440px]:gap-1.5 sm:gap-2" : "gap-1"

  return (
    <span
      className={cn(
        "flex items-center",
        size === "sm"
          ? "gap-2"
          : size === "lg"
            ? "gap-2 min-[440px]:gap-3 sm:gap-4"
            : "gap-3 sm:gap-4"
      )}
    >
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

function InputCell({ slot, size }: { slot?: SlotProps; size: PinSize }) {
  return (
    <Cell
      size={size}
      className={cn(
        "relative transition-colors",
        slot?.isActive && "z-10 border-primary ring-2 ring-primary/25"
      )}
    >
      {slot?.char}
      {slot?.hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-1/2 w-px bg-primary" />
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
      render={({ slots }) => (
        <Groups
          size={size}
          render={(i) => <InputCell key={i} slot={slots[i]} size={size} />}
        />
      )}
    />
  )
}
