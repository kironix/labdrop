import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { TDropMeta } from "@/types"

import { serverApi, ServerApiError } from "@/lib/server-api"
import { buttonVariants } from "@/components/ui/button"
import { PageShell } from "@/components/page-shell"
import { ClaimTicket } from "@/components/shared/sent/claim-ticket"

const codePattern = /^\d{6}$/

export async function generateMetadata({
  params,
}: PageProps<"/sent/[code]">): Promise<Metadata> {
  const { code } = await params
  return {
    title: codePattern.test(code) ? "Your drop" : "Page not found",
    robots: { index: false, follow: false },
  }
}

async function getSentStatus(code: string) {
  try {
    const meta = await serverApi<TDropMeta>(`/drops/${code}`, {
      cache: "no-store",
      forwardClient: true,
    })
    const checkedAt = Date.now()
    if (
      meta.remainingDownloads <= 0 ||
      Date.parse(meta.expiresAt) <= checkedAt
    ) {
      return { state: "gone" } as const
    }
    return { state: "active", meta, checkedAt } as const
  } catch (error) {
    const status = error instanceof ServerApiError ? error.status : null
    if (status === 404) return { state: "gone" } as const
    return { state: "unavailable", limited: status === 429 } as const
  }
}

async function SentStatus({ code }: { code: string }) {
  const result = await getSentStatus(code)
  if (result.state === "gone") return <Gone />
  if (result.state === "unavailable") {
    return (
      <div className="flex flex-col items-start gap-4">
        <h1 className="text-2xl font-medium">Couldn’t check this drop</h1>
        <p className="text-muted-foreground">
          {result.limited
            ? "Too many attempts. Wait a few minutes before trying again."
            : "The status check failed. Reload this page to try again."}
        </p>
        <a
          href={`/sent/${code}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Try again
        </a>
      </div>
    )
  }

  const { meta, checkedAt } = result
  return (
    <ClaimTicket
      key={meta.createdAt}
      code={code}
      checkedAt={checkedAt}
      expiresAt={meta.expiresAt}
      createdAt={meta.createdAt}
      initialOpens={meta.downloadCount}
      maxDownloads={meta.maxDownloads}
      passwordProtected={meta.passwordProtected}
    />
  )
}

function Gone() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-medium">This drop is gone</h1>
      <p className="text-muted-foreground">
        It may have expired, been destroyed, or reached its open limit.
      </p>
      <Link href="/" className={buttonVariants()}>
        New drop
      </Link>
    </div>
  )
}

export default async function SentPage({ params }: PageProps<"/sent/[code]">) {
  const { code } = await params
  if (!codePattern.test(code)) notFound()

  return (
    <PageShell>
      <div className="enter">
        <SentStatus code={code} />
      </div>
    </PageShell>
  )
}
