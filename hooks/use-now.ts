"use client"

import * as React from "react"

function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, 1000)
  return () => window.clearInterval(id)
}

const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000
const getServerSnapshot = () => null

export function useNow() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
