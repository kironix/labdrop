"use client"

import * as React from "react"
import { Config } from "@/config"
import type { TSenderTicket } from "@/types"

/**
 * The destroy token lives only in this tab's sessionStorage, so closing
 * the tab on a lab PC leaves nothing behind that could manage the drop.
 */
function readRaw() {
  try {
    return sessionStorage.getItem(Config.keys.senderTickets) ?? "{}"
  } catch {
    return "{}"
  }
}

function parse(raw: string): Record<string, TSenderTicket> {
  try {
    return JSON.parse(raw) as Record<string, TSenderTicket>
  } catch {
    return {}
  }
}

export function saveSenderTicket(ticket: TSenderTicket) {
  const all = parse(readRaw())
  all[ticket.code] = ticket
  sessionStorage.setItem(Config.keys.senderTickets, JSON.stringify(all))
}

const noopSubscribe = () => () => {}

/** undefined while rendering on the server, null when this tab has no ticket */
export function useSenderTicket(code: string) {
  const raw = React.useSyncExternalStore(
    noopSubscribe,
    readRaw,
    () => undefined
  )

  return React.useMemo(
    () => (raw === undefined ? undefined : (parse(raw)[code] ?? null)),
    [raw, code]
  )
}
