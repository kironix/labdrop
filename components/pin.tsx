"use client"

import * as React from "react"
import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp"

import { cn } from "@/lib/utils"

const sizes = {
  sm: { root: "max-w-[208px]", cell: "aspect-[7/9] text-[min(15px,7.2cqi)]" },
  md: { root: "max-w-[272px]", cell: "aspect-[5/6] text-[min(20px,7.4cqi)]" },
  lg: { root: "max-w-[392px]", cell: "aspect-[7/9] text-[min(32px,8.2cqi)]" },
} as const

type PinSize = keyof typeof sizes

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
        "flex min-w-0 flex-1 items-center justify-center border bg-card font-display font-medium tabular-nums",
        sizes[size].cell,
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
  return (
    <span className={cn("@container block w-full", sizes[size].root)}>
      <span className="flex items-center gap-[4cqi]">
        {[0, 3].map((start) => (
          <span key={start} className="flex min-w-0 flex-1 gap-[1.6cqi]">
            {[0, 1, 2].map((i) => render(start + i))}
          </span>
        ))}
      </span>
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
      className={cn("flex w-full", sizes[size].root, className)}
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
      containerClassName="flex w-full items-center has-disabled:opacity-50"
      render={({ slots }) => (
        <Groups
          size={size}
          render={(i) => <InputCell key={i} slot={slots[i]} size={size} />}
        />
      )}
    />
  )
}
