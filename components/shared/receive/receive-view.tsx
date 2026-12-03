"use client"

import * as React from "react"
import Link from "next/link"
import { Config } from "@/config"
import type { TClaimResponse, TDropMeta } from "@/types"
import { formatBytes, formatPin, formatTimeLeft, pluralize } from "@/utils"
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileIcon,
  FileTextIcon,
  LockIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { api, RequestError } from "@/lib/api-client"
import { LANGUAGES } from "@/lib/schema"
import { cn } from "@/lib/utils"
import { useCopy } from "@/hooks/use-copy"
import { useNow } from "@/hooks/use-now"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { IconSwap, RevealGroup, RevealItem, Swap } from "@/components/motion"
import { PinDisplay } from "@/components/pin"

import { DropGone } from "./drop-gone"

function isCode(language: string | null) {
  return Boolean(language && language !== "plaintext")
}

function languageLabel(value: string | null) {
  return LANGUAGES.find((l) => l.value === value)?.label ?? "Plain text"
}

function triggerDownload(url: string, name: string) {
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.rel = "noopener"
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export function ReceiveView({ meta }: { meta: TDropMeta }) {
  const now = useNow()
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [result, setResult] = React.useState<TClaimResponse | null>(null)
  const [gone, setGone] = React.useState(false)
  const passwordRef = React.useRef<HTMLInputElement>(null)

  const msLeft = now === null ? null : new Date(meta.expiresAt).getTime() - now
  const isLastOpen = meta.remainingDownloads === 1

  const timedOut = msLeft !== null && msLeft <= 0

  async function claim(event: React.FormEvent) {
    event.preventDefault()
    if (meta.passwordProtected && !password) {
      setError("Enter the password")
      passwordRef.current?.focus()
      return
    }

    setPending(true)
    setError(null)

    try {
      const claimed = await api.claimDrop(meta.code, password || undefined)
      setResult(claimed)

      if (claimed.type === "file") {
        claimed.files.forEach((file, i) => {
          window.setTimeout(() => triggerDownload(file.url, file.name), i * 400)
        })
      }
    } catch (err) {
      if (err instanceof RequestError && err.status === 404) {
        setGone(true)
      } else {
        setError(err instanceof RequestError ? err.message : "Couldn't open it")
        if (err instanceof RequestError && err.status === 401) {
          passwordRef.current?.select()
        }
      }
    } finally {
      setPending(false)
    }
  }

  const stage = result ? "claimed" : gone || timedOut ? "gone" : "locked"

  return (
    <Swap id={stage}>
      {stage === "claimed" && result ? (
        <ClaimedView meta={meta} result={result} />
      ) : stage === "gone" ? (
        <DropGone code={meta.code} />
      ) : (
        <LockedView
          meta={meta}
          msLeft={msLeft}
          isLastOpen={isLastOpen}
          password={password}
          setPassword={setPassword}
          error={error}
          pending={pending}
          passwordRef={passwordRef}
          onSubmit={claim}
        />
      )}
    </Swap>
  )
}

function LockedView({
  meta,
  msLeft,
  isLastOpen,
  password,
  setPassword,
  error,
  pending,
  passwordRef,
  onSubmit,
}: {
  meta: TDropMeta
  msLeft: number | null
  isLastOpen: boolean
  password: string
  setPassword: (value: string) => void
  error: string | null
  pending: boolean
  passwordRef: React.RefObject<HTMLInputElement | null>
  onSubmit: (event: React.FormEvent) => void
}) {
  const actionLabel =
    meta.type === "text"
      ? isCode(meta.language)
        ? "Show code"
        : "Show note"
      : meta.files.length === 1
        ? "Download file"
        : `Download ${meta.files.length} files`

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium">
          {meta.type === "text"
            ? isCode(meta.language)
              ? "Someone sent you some code"
              : "Someone sent you a note"
            : `Someone sent you ${pluralize(meta.files.length, "file")}`}
        </h1>
        <p className="text-muted-foreground">
          {isLastOpen
            ? "This is the last open. It is deleted right after."
            : `It can be opened ${pluralize(meta.remainingDownloads, "more time")} before it burns.`}
        </p>
      </div>

      <form onSubmit={onSubmit} className="border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b px-4 py-4 sm:px-6">
          <PinDisplay code={meta.code} size="sm" />
          <dl className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs whitespace-nowrap text-muted-foreground">
            <div className="flex gap-1.5">
              <dt>Burns in</dt>
              <dd className="text-foreground">
                {msLeft === null ? (
                  <Skeleton className="inline-block h-3.5 w-14 align-middle" />
                ) : (
                  formatTimeLeft(msLeft)
                )}
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt>Opens left</dt>
              <dd className="text-foreground">{meta.remainingDownloads}</dd>
            </div>
          </dl>
        </div>

        {meta.type === "text" ? (
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <FileTextIcon
              className="size-4 text-muted-foreground"
              strokeWidth={1.5}
            />
            <span className="text-sm">
              {isCode(meta.language)
                ? `${languageLabel(meta.language)} snippet`
                : "Text note"}
            </span>
          </div>
        ) : (
          <ul className="divide-y">
            {meta.files.map((file, i) => (
              <li
                key={`${file.name}-${i}`}
                className="flex h-12 items-center gap-3 px-4 sm:px-6"
              >
                <FileIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {file.name}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatBytes(file.size)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-4 border-t px-4 py-5 sm:px-6">
          {meta.passwordProtected && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="claim-password"
                className="flex items-center gap-2 text-caption font-medium"
              >
                <LockIcon
                  className="size-3.5 text-muted-foreground"
                  strokeWidth={1.5}
                />
                Password
              </label>
              <Input
                ref={passwordRef}
                id="claim-password"
                type="password"
                autoComplete="off"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(error) || undefined}
                maxLength={Config.limits.maxPasswordLength}
                className="h-10 px-3 text-sm md:text-sm"
              />
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={error ?? "hint"}
                role={error ? "alert" : undefined}
                initial={{ opacity: 0, x: error ? -4 : 0 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "text-caption",
                  error ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {error ??
                  (meta.type === "file"
                    ? `${formatBytes(meta.totalSize)} in total`
                    : "Opening counts as one open")}
              </motion.p>
            </AnimatePresence>
            <Button
              type="submit"
              disabled={pending}
              className="h-11 px-4 text-sm sm:min-w-44"
            >
              {pending ? "Opening" : actionLabel}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function ClaimedView({
  meta,
  result,
}: {
  meta: TDropMeta
  result: TClaimResponse
}) {
  const { copied, copy } = useCopy()
  const burned = result.remainingDownloads === 0

  const status = burned
    ? "Deleted from the server. This page is the only copy now."
    : `It can be opened ${pluralize(result.remainingDownloads, "more time")}.`

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium">
          {result.type === "text"
            ? isCode(result.language)
              ? "Here's the code"
              : "Here's the note"
            : result.files.length === 1
              ? "Downloading your file"
              : `Downloading ${result.files.length} files`}
        </h1>
        <p className="text-muted-foreground">{status}</p>
      </div>

      {result.type === "text" ? (
        <div className="border bg-card">
          <div className="flex h-12 items-center justify-between gap-4 border-b pr-2 pl-5 sm:pl-6">
            <span className="font-mono text-xs text-muted-foreground">
              {languageLabel(result.language)} ·{" "}
              {pluralize(result.text.split("\n").length, "line")}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copy(result.text)}
              className="h-8 gap-2 px-3 text-caption"
            >
              <IconSwap id={copied ? "done" : "copy"}>
                {copied ? (
                  <CheckIcon strokeWidth={1.5} />
                ) : (
                  <CopyIcon strokeWidth={1.5} />
                )}
              </IconSwap>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="code-block max-h-[60vh] overflow-x-hidden overflow-y-auto px-4 py-4 sm:px-6">
            {result.html ? (
              <div dangerouslySetInnerHTML={{ __html: result.html }} />
            ) : (
              <pre className="font-mono text-caption leading-5 [overflow-wrap:anywhere] whitespace-break-spaces">
                {result.text}
              </pre>
            )}
          </div>
        </div>
      ) : (
        <div className="border bg-card">
          <RevealGroup className="divide-y" amount={0}>
            {result.files.map((file, i) => (
              <RevealItem
                key={`${file.name}-${i}`}
                className="flex h-14 items-center gap-3 pr-2 pl-5 sm:pl-6"
              >
                <FileIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {file.name}
                </span>
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                  {formatBytes(file.size)}
                </span>
                <a
                  href={file.url}
                  download={file.name}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 gap-2 px-3 text-caption"
                  )}
                >
                  <DownloadIcon strokeWidth={1.5} />
                  Save
                </a>
              </RevealItem>
            ))}
          </RevealGroup>
          <p className="border-t px-4 py-3 text-caption text-muted-foreground sm:px-6">
            Download didn&apos;t start? Use Save. These links stop working in{" "}
            {Math.round(Config.downloadUrlTtlSeconds / 60)} minutes.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 px-4 text-sm"
          )}
        >
          Send something back
        </Link>
        <span className="font-mono text-xs text-muted-foreground">
          Drop {formatPin(meta.code)}
        </span>
      </div>
    </div>
  )
}
