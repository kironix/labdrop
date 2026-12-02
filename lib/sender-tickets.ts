import type { TSenderTicket } from "@/types"
import { Config } from "@/config"

/**
 * The destroy token lives only in this tab's sessionStorage, so closing
 * the tab on a lab PC leaves nothing behind that could manage the drop.
 */
function readAll(): Record<string, TSenderTicket> {
  try {
    return JSON.parse(
      sessionStorage.getItem(Config.keys.senderTickets) ?? "{}"
    ) as Record<string, TSenderTicket>
  } catch {
    return {}
  }
}

function writeAll(tickets: Record<string, TSenderTicket>) {
  sessionStorage.setItem(Config.keys.senderTickets, JSON.stringify(tickets))
}

export function saveSenderTicket(ticket: TSenderTicket) {
  writeAll({ ...readAll(), [ticket.code]: ticket })
}

export function getSenderTicket(code: string) {
  return readAll()[code] ?? null
}

export function removeSenderTicket(code: string) {
  const all = readAll()
  delete all[code]
  writeAll(all)
}
