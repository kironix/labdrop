import type { Metadata } from "next"

import { PageShell } from "@/components/page-shell"
import { CodeEntry } from "@/components/shared/receive/code-entry"

export const metadata: Metadata = {
  title: "Receive",
}

export default function ReceiveEntryPage() {
  return (
    <PageShell className="max-w-md">
      <div className="enter flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-medium">Open a drop</h1>
          <p className="text-muted-foreground">
            Type the 6-digit code shown on the computer that made it
          </p>
        </div>
        <CodeEntry autoFocus size="lg" />
      </div>
    </PageShell>
  )
}
