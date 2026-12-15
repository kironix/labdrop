import type { Metadata } from "next"
import { cookies } from "next/headers"
import type { TDropMeta } from "@/types"

import { serverApi, ServerApiError } from "@/lib/server-api"
import { PageShell } from "@/components/page-shell"
import { DropGone } from "@/components/shared/receive/drop-gone"
import {
  ReceiveView,
  ResumeView,
} from "@/components/shared/receive/receive-view"

export const metadata: Metadata = {
  title: "Open drop",
  robots: { index: false, follow: false },
}

export default async function ReceivePage({ params }: PageProps<"/r/[code]">) {
  const { code: raw } = await params
  const code = raw.replace(/\D/g, "")

  if (code.length !== 6) {
    return (
      <PageShell>
        <DropGone message="That isn't a 6-digit code" />
      </PageShell>
    )
  }

  // The final open closes the PIN immediately. Check the tab's session
  // before showing a password prompt or reporting the drop as gone.
  if ((await cookies()).has("labdrop-opened")) {
    return (
      <PageShell>
        <ResumeView key={code} code={code} />
      </PageShell>
    )
  }

  let meta: TDropMeta | null = null
  let limited = false

  try {
    meta = await serverApi<TDropMeta>(`/drops/${code}`, {
      cache: "no-store",
      forwardClient: true,
    })
  } catch (error) {
    if (!(error instanceof ServerApiError)) throw error
    if (error.status === 429) limited = true
    else if (error.status !== 404) throw error
  }

  const content = limited ? (
    <DropGone message="Too many wrong codes. Wait a few minutes" />
  ) : meta ? (
    <ReceiveView meta={meta} />
  ) : (
    <DropGone code={code} />
  )

  return (
    <PageShell>
      <div className="enter">{content}</div>
    </PageShell>
  )
}
