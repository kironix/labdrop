import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageShell } from "@/components/page-shell"
import { ClaimTicket } from "@/components/shared/sent/claim-ticket"

export const metadata: Metadata = {
  title: "Your drop",
  robots: { index: false, follow: false },
}

export default async function SentPage({ params }: PageProps<"/sent/[code]">) {
  const { code } = await params

  if (!/^\d{6}$/.test(code)) notFound()

  return (
    <PageShell>
      <div className="enter">
        <ClaimTicket code={code} />
      </div>
    </PageShell>
  )
}
