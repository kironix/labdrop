"use client"

import * as React from "react"
import Link from "next/link"
import type { TDropMeta } from "@/types"
import { formatPin, formatTimeLeft } from "@/utils"
import { CheckIcon, CopyIcon, LockIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"

import { api, RequestError } from "@/lib/api-client"
import { useSenderTicket } from "@/lib/sender-tickets"
import { cn } from "@/lib/utils"
import { useCopy } from "@/hooks/use-copy"
import { useNow } from "@/hooks/use-now"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { BrandedQr } from "@/components/branded-qr"
import { IconSwap, Swap } from "@/components/motion"
import { PinDisplay } from "@/components/pin"

const POLL_MS = 4000

const noopSubscribe = () => () => {}

type Ending = "gone" | "expired" | "destroyed"

const endingCopy: Record<Ending, { stamp: string; detail: string }> = {
  gone: {
    stamp: "Gone",
    detail: "The open limit was reached or the drop was destroyed.",
  },
  expired: {
    stamp: "Expired",
    detail: "The time limit for this drop has passed.",
  },
  destroyed: {
    stamp: "Destroyed",
    detail: "You destroyed it. Nobody can open it now",
  },
}

type TicketProps = Pick<
  TDropMeta,
  "code" | "createdAt" | "expiresAt" | "maxDownloads" | "passwordProtected"
> & {
  checkedAt: number
  initialOpens: number
}

export function ClaimTicket({
  code,
  checkedAt,
  createdAt,
  expiresAt,
  initialOpens,
  maxDownloads,
  passwordProtected,
}: TicketProps) {
  const saved = useSenderTicket(code)
  // A PIN can be reused after the old drop is deleted.
  const ticket = saved?.expiresAt === expiresAt ? saved : null
  const [opens, setOpens] = React.useState(initialOpens)
  const [endedBy, setEndedBy] = React.useState<Ending | null>(null)
  const [confirming, setConfirming] = React.useState(false)
  const [destroying, setDestroying] = React.useState(false)
  const origin = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => ""
  )
  const now = useNow() ?? checkedAt
  const { copied, copy } = useCopy()

  const expiry = Date.parse(expiresAt)
  const msLeft = expiry - now
  const timedOut = msLeft <= 0
  const ending: Ending | null = endedBy ?? (timedOut ? "expired" : null)

  const end = React.useCallback((why: Ending) => {
    setEndedBy((current) => current ?? why)
  }, [])

  React.useEffect(() => {
    if (ending) return

    let stopped = false

    async function poll() {
      if (document.visibilityState !== "visible") return
      try {
        const meta = await api.getDrop(code)
        if (stopped) return
        if (meta.createdAt !== createdAt || meta.remainingDownloads <= 0) {
          end("gone")
          return
        }
        setOpens((count) => Math.max(count, meta.downloadCount))
      } catch (error) {
        if (stopped || !(error instanceof RequestError)) return
        if (error.status === 404) {
          end(Date.now() >= expiry ? "expired" : "gone")
        }
      }
    }

    if (Date.now() - checkedAt >= POLL_MS) void poll()
    const id = window.setInterval(poll, POLL_MS)
    document.addEventListener("visibilitychange", poll)
    return () => {
      stopped = true
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", poll)
    }
  }, [checkedAt, createdAt, ending, code, expiry, end])

  React.useEffect(() => {
    if (!confirming) return
    const id = window.setTimeout(() => setConfirming(false), 3000)
    return () => window.clearTimeout(id)
  }, [confirming])

  async function destroy() {
    if (!ticket) return
    if (!confirming) {
      setConfirming(true)
      return
    }
    setDestroying(true)
    try {
      await api.destroyDrop(code, ticket.destroyToken)
      end("destroyed")
    } catch (error) {
      if (error instanceof RequestError && error.status === 404) {
        end(Date.now() >= expiry ? "expired" : "gone")
      } else {
        toast.error(
          error instanceof RequestError ? error.message : "Couldn't destroy it"
        )
      }
    } finally {
      setDestroying(false)
      setConfirming(false)
    }
  }

  const link = `${origin}/r/${code}`
  const displayLink = link.replace(/^https?:\/\//, "")
  const total = expiry - Date.parse(createdAt)
  const fractionLeft = total <= 0 ? 1 : Math.max(0, Math.min(1, msLeft / total))
  const ended = ending !== null
  const canManage = ticket && !ended

  return (
    <div className="flex flex-col gap-8">
      <Swap id={ending ?? "live"} className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium">
          {ended ? "This drop is gone" : "This drop is active"}
        </h1>
        <p className="text-muted-foreground">
          {ended
            ? endingCopy[ending].detail
            : ticket
              ? "Scan the QR or enter the code on the other device. Keep this tab open to destroy the drop early."
              : "Only the tab that created this drop can manage it."}
        </p>
      </Swap>

      <article
        aria-label={`Drop ${formatPin(code)}`}
        className={cn(
          "relative grid overflow-hidden border bg-card transition-opacity duration-300 md:grid-cols-[minmax(0,1fr)_auto_auto]",
          ended && "opacity-90"
        )}
      >
        <div className="flex min-w-0 flex-col gap-6 p-5 sm:p-8">
          <div className="flex items-center justify-between gap-4 font-mono text-xs text-muted-foreground">
            <span className="truncate">{ticket?.label ?? "Drop status"}</span>
            <span className="shrink-0">
              {origin &&
                new Date(createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </span>
          </div>

          <div className="relative w-full max-w-[392px]">
            <PinDisplay
              code={code}
              size="lg"
              className={cn("transition-opacity", ended && "opacity-35")}
            />
            <AnimatePresence>
              {ended && (
                <motion.span
                  key={ending}
                  className="absolute top-1/2 left-1/2 border-2 border-destructive bg-card px-3 py-1 font-display text-lg font-medium whitespace-nowrap text-destructive"
                  initial={{
                    opacity: 0,
                    scale: 1.6,
                    rotate: -14,
                    x: "-50%",
                    y: "-50%",
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: -6,
                    x: "-50%",
                    y: "-50%",
                  }}
                  transition={{ type: "spring", stiffness: 520, damping: 28 }}
                >
                  {endingCopy[ending].stamp}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {canManage && (
            <div className="flex min-w-0 items-center gap-2">
              <span className="min-w-0 truncate font-mono text-caption text-muted-foreground">
                {displayLink}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Copy link"
                onClick={() => copy(link)}
              >
                <IconSwap id={copied ? "done" : "copy"}>
                  {copied ? (
                    <CheckIcon strokeWidth={1.5} />
                  ) : (
                    <CopyIcon strokeWidth={1.5} />
                  )}
                </IconSwap>
              </Button>
            </div>
          )}

          <dl className="grid grid-cols-3 gap-x-3 gap-y-4 border-t pt-5 sm:gap-x-4">
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Burns in</dt>
              <dd className="font-mono text-sm whitespace-nowrap">
                {ended ? "—" : formatTimeLeft(msLeft)}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Opened</dt>
              <dd className="font-mono text-sm whitespace-nowrap">
                {ending === "gone" ? "—" : opens} of {maxDownloads}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Password</dt>
              <dd className="flex items-center gap-1.5 text-sm">
                {passwordProtected ? (
                  <>
                    <LockIcon
                      className="size-3.5 text-muted-foreground"
                      strokeWidth={1.5}
                    />
                    Set
                  </>
                ) : (
                  "None"
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div aria-hidden="true" className="relative">
          <div className="perforation-x h-px w-full md:hidden" />
          <div className="perforation hidden h-full w-px md:block" />
          <span className="absolute top-1/2 -left-2.5 size-5 -translate-y-1/2 rounded-full border bg-background md:hidden" />
          <span className="absolute top-1/2 -right-2.5 size-5 -translate-y-1/2 rounded-full border bg-background md:hidden" />
          <span className="absolute -top-2.5 left-1/2 hidden size-5 -translate-x-1/2 rounded-full border bg-background md:block" />
          <span className="absolute -bottom-2.5 left-1/2 hidden size-5 -translate-x-1/2 rounded-full border bg-background md:block" />
        </div>

        <div
          className={cn(
            "flex flex-col items-center justify-center gap-3 p-5 transition-colors duration-300 sm:p-8",
            ended
              ? "bg-muted text-muted-foreground"
              : "bg-[var(--stub)] text-[var(--stub-foreground)]"
          )}
        >
          {canManage ? (
            <>
              <div className="bg-white p-3">
                <BrandedQr
                  value={link}
                  size={152}
                  label={`QR code for ${displayLink}`}
                />
              </div>
              <span className="text-caption">Scan to open</span>
            </>
          ) : ended ? (
            <span className="text-caption">No longer valid</span>
          ) : saved === undefined ? (
            <Skeleton className="size-[176px]" />
          ) : (
            <span className="text-caption">View only</span>
          )}
        </div>

        {!ended && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary transition-transform duration-1000 ease-linear"
            style={{ transform: `scaleX(${fractionLeft})` }}
          />
        )}
      </article>

      <div className="flex flex-wrap items-center gap-3">
        {canManage && (
          <Button
            variant="destructive"
            onClick={destroy}
            disabled={destroying}
            className="h-10 px-4 text-sm"
          >
            {destroying
              ? "Destroying"
              : confirming
                ? "Click again to destroy"
                : "Destroy now"}
          </Button>
        )}
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: ended ? "default" : "outline" }),
            "h-10 px-4 text-sm"
          )}
        >
          New drop
        </Link>
      </div>
    </div>
  )
}
