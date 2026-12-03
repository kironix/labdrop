import { PageShell } from "@/components/page-shell"
import { TicketSkeleton } from "@/components/shared/sent/ticket-skeleton"

export default function Loading() {
  return (
    <PageShell>
      <TicketSkeleton />
    </PageShell>
  )
}
