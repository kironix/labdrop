import type { Metadata } from "next"
import { headers } from "next/headers"

import { ApiError, getClientIp } from "@/lib/api-response"
import { getDropMeta } from "@/lib/drop-service"
import { PageShell } from "@/components/page-shell"
import { DropGone } from "@/components/shared/receive/drop-gone"
import { ReceiveView } from "@/components/shared/receive/receive-view"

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

  let meta: Awaited<ReturnType<typeof getDropMeta>> = null
  let limited = false

  try {
    meta = await getDropMeta(code, getClientIp(await headers()))
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 429)) throw error
    limited = true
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
