"use client"

import * as React from "react"

/** Current time, ticking every second. null until mounted to avoid hydration drift. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = React.useState<number | null>(null)

  React.useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return now
}
