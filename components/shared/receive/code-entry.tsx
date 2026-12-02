"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { PinInput } from "@/components/pin"

/** Type the 6-digit code from the sending device; opens it when complete */
export function CodeEntry({
  autoFocus,
  size = "md",
}: {
  autoFocus?: boolean
  size?: "md" | "lg"
}) {
  const router = useRouter()
  const [code, setCode] = React.useState("")
  const [pending, startTransition] = React.useTransition()

  function open(value: string) {
    if (value.length !== 6) return
    startTransition(() => router.push(`/r/${value}`))
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        open(code)
      }}
    >
      <label htmlFor="pin" className="sr-only">
        6-digit code
      </label>
      <PinInput
        id="pin"
        size={size}
        value={code}
        onChange={setCode}
        onComplete={open}
        autoFocus={autoFocus}
        disabled={pending}
      />
      <Button
        type="submit"
        variant="outline"
        disabled={code.length !== 6 || pending}
        className="h-10 text-sm"
      >
        {pending ? "Opening" : "Open drop"}
      </Button>
    </form>
  )
}
