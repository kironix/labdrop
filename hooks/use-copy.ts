"use client"

import * as React from "react"
import { toast } from "sonner"

export function useCopy(resetMs = 1600) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | null>(null)

  React.useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  const copy = React.useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        if (timer.current) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), resetMs)
      } catch {
        toast.error("Couldn't copy. Select the text and copy it by hand.")
      }
    },
    [resetMs]
  )

  return { copied, copy }
}
