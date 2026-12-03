"use client"

import * as React from "react"
import Link from "next/link"
import type { TSenderTicket } from "@/types"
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

import { TicketSkeleton } from "./ticket-skeleton"

const POLL_MS = 4000

const noopSubscribe = () => () => {}

type Ending = "opened" | "expired" | "destroyed"

const endingCopy: Record<Ending, { stamp: string; detail: string }> = {
  opened: {
    stamp: "Opened",
    detail: "It was opened and is now deleted from the server",
  },
  expired: {
    stamp: "Expired",
    detail: "Time ran out before it was opened. It is deleted",
  },
  destroyed: {
    stamp: "Destroyed",
    detail: "You destroyed it. Nobody can open it now",
  },
}

export function ClaimTicket({ code }: { code: string }) {
  const ticket: TSenderTicket | null | undefined = useSenderTicket(code)
  const [opens, setOpens] = React.useState(0)
  const [endedBy, setEndedBy] = React.useState<Ending | null>(null)
  const [confirming, setConfirming] = React.useState(false)
  const [destroying, setDestroying] = React.useState(false)
  const origin = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => ""
  )
  const now = useNow()
  const { copied, copy } = useCopy()

  const expiresAt = ticket ? new Date(ticket.expiresAt).getTime() : 0
  const createdAt = ticket ? new Date(ticket.createdAt).getTime() : 0
  const msLeft = now === null ? null : expiresAt - now

  const timedOut = msLeft !== null && msLeft <= 0
  const ending: Ending | null = endedBy ?? (timedOut ? "expired" : null)

  const end = React.useCallback((why: Ending) => {
    setEndedBy((current) => current ?? why)
  }, [])

  React.useEffect(() => {
    if (!ticket || ending) return

    let stopped = false

    async function poll() {
      if (document.visibilityState !== "visible") return
      try {
        const meta = await api.getDrop(code)
        if (!stopped) setOpens(meta.downloadCount)
      } catch (error) {
        if (stopped || !(error instanceof RequestError)) return
        if (error.status === 404) {
          end(Date.now() >= expiresAt ? "expired" : "opened")
        }
      }
    }

    poll()
    const id = window.setInterval(poll, POLL_MS)
    document.addEventListener("visibilitychange", poll)
    return () => {
      stopped = true
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", poll)
    }
  }, [ticket, ending, code, expiresAt, end])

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
        end(Date.now() >= expiresAt ? "expired" : "opened")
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

  if (ticket === undefined) {
    return <TicketSkeleton />
  }

  if (ticket === null) {
    return (
      <motion.div
        className="flex flex-col items-start gap-4"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="text-2xl font-medium">
          This tab doesn&apos;t hold drop {formatPin(code)}
        </h1>
        <p className="max-w-prose text-muted-foreground">
          The ticket that manages a drop lives only in the tab that made it, so
          nothing is left behind on a shared computer. The drop still burns on
          its own when it is opened or expires.
        </p>
        <Link
          href="/"
          className={cn(buttonVariants(), "mt-2 h-10 px-4 text-sm")}
        >
          Make a new drop
        </Link>
      </motion.div>
    )
  }

  const link = `${origin}/r/${code}`
  const displayLink = link.replace(/^https?:\/\//, "")
  const total = expiresAt - createdAt
  const fractionLeft =
    msLeft === null || total <= 0 ? 1 : Math.max(0, Math.min(1, msLeft / total))
  const ended = ending !== null

  return (
    <motion.div
      className="flex flex-col gap-8"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <Swap id={ending ?? "live"} className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium">
          {ended ? "This drop is gone" : "Open it on the other device"}
        </h1>
        <p className="text-muted-foreground">
          {ended
            ? endingCopy[ending].detail
            : "Scan the QR, or go to the link and type the code. Keep this tab open to destroy it early."}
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
            <span className="truncate">{ticket.label}</span>
            <span className="shrink-0">
              {new Date(ticket.createdAt).toLocaleTimeString([], {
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

          {!ended && (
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
                {ended ? (
                  "—"
                ) : msLeft === null ? (
                  <Skeleton className="inline-block h-4 w-16 align-middle" />
                ) : (
                  formatTimeLeft(msLeft)
                )}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Opened</dt>
              <dd className="font-mono text-sm whitespace-nowrap">
                {ending === "opened" ? ticket.maxDownloads : opens} of{" "}
                {ticket.maxDownloads}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Password</dt>
              <dd className="flex items-center gap-1.5 text-sm">
                {ticket.passwordProtected ? (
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
          <div
            className={cn(
              "bg-white p-3 transition-opacity",
              ended && "opacity-20 grayscale"
            )}
          >
            <BrandedQr
              value={link}
              size={152}
              label={`QR code for ${displayLink}`}
            />
          </div>
          <span className="text-caption">
            {ended ? "No longer valid" : "Scan to open"}
          </span>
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
        {!ended && (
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
    </motion.div>
  )
}
