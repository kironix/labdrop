"use client"

import * as React from "react"

function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, 1000)
  return () => window.clearInterval(id)
}

// Floored to the second so repeated reads within one tick stay equal
const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000
const getServerSnapshot = () => null

/** Current time, ticking every second. null on the server to avoid hydration drift. */
export function useNow() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
