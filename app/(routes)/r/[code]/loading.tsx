import { PageShell } from "@/components/page-shell"
import { ReceiveSkeleton } from "@/components/shared/receive/receive-skeleton"

export default function Loading() {
  return (
    <PageShell>
      <ReceiveSkeleton />
    </PageShell>
  )
}
