"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Config, type ExpiryValue } from "@/config"
import type { TDropType, TLimits } from "@/types"
import { formatBytes, pluralize } from "@/utils"
import { FileIcon, FileTextIcon, UploadIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { api, RequestError, uploadWithProgress } from "@/lib/api-client"
import { LANGUAGES, uploadHeaderBytes, type LanguageValue } from "@/lib/schema"
import { saveSenderTicket } from "@/lib/sender-tickets"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/ui/password-input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Swap } from "@/components/motion"
import { Segmented } from "@/components/segmented"

async function fileMetadata(file: File) {
  try {
    const header = new Uint8Array(
      await file.slice(0, uploadHeaderBytes).arrayBuffer()
    )
    const headerHex = Array.from(header, (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("")
    return {
      name: file.name,
      size: file.size,
      contentType: file.type || "application/octet-stream",
      headerHex,
    }
  } catch {
    throw new RequestError(
      0,
      `Could not read ${file.name}. Choose the file again.`
    )
  }
}

const modeOptions = [
  {
    value: "file",
    label: (
      <span className="inline-flex items-center gap-2">
        <FileIcon className="size-4" strokeWidth={1.5} /> File
      </span>
    ),
  },
  {
    value: "text",
    label: (
      <span className="inline-flex items-center gap-2">
        <FileTextIcon className="size-4" strokeWidth={1.5} /> Note or code
      </span>
    ),
  },
] as const

const expiryOptions = Config.expiryOptions.map((o) => ({
  value: o.value as ExpiryValue,
  label: o.label.replace("minutes", "min"),
}))

const downloadOptions = Config.downloadOptions.map((n) => ({
  value: n as number,
  label: n === 1 ? "Once" : `${n} times`,
}))

const languageItems = LANGUAGES.map((l) => ({ value: l.value, label: l.label }))

type Phase =
  | { kind: "idle" }
  | { kind: "creating" }
  | { kind: "uploading"; percent: number }
  | { kind: "finishing" }

function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor?: string
  children: React.ReactNode
  hint?: React.ReactNode
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <label htmlFor={htmlFor} className="text-caption font-medium">
        {children}
      </label>
      {hint && (
        <span className="font-mono text-xs text-muted-foreground">{hint}</span>
      )}
    </div>
  )
}

export function DropComposer({
  className,
  limits: { maxFileBytes, maxDropBytes, maxFiles, maxTextLength, uploadQuota },
}: {
  className?: string
  limits: TLimits
}) {
  const router = useRouter()
  const inputRef = React.useRef<HTMLInputElement>(null)

  const [mode, setMode] = React.useState<TDropType>("file")
  const [files, setFiles] = React.useState<File[]>([])
  const [dragging, setDragging] = React.useState(false)
  const [text, setText] = React.useState("")
  const [language, setLanguage] = React.useState<LanguageValue>("plaintext")
  const [expiry, setExpiry] = React.useState<ExpiryValue>("10m")
  const [maxDownloads, setMaxDownloads] = React.useState(1)
  const [password, setPassword] = React.useState("")
  const [phase, setPhase] = React.useState<Phase>({ kind: "idle" })
  const [error, setError] = React.useState<string | null>(null)

  const totalSize = files.reduce((sum, f) => sum + f.size, 0)
  const overSize = totalSize > maxDropBytes
  const perFileCap = maxFileBytes < maxDropBytes
  const tooBigFile = files.find((f) => f.size > maxFileBytes)
  const busy = phase.kind !== "idle"

  const addFiles = React.useCallback(
    (list: FileList | null) => {
      if (busy || !list?.length) return
      const next = [...files]
      for (const file of Array.from(list)) {
        const duplicate = next.some(
          (f) =>
            f.name.trim().normalize() === file.name.trim().normalize() &&
            f.size === file.size
        )
        if (duplicate) {
          setError(`${file.name} is already selected.`)
          return
        }
        if (next.length >= maxFiles) {
          setError(`Choose up to ${maxFiles} files per drop.`)
          return
        }
        next.push(file)
      }
      setError(null)
      setFiles(next)
    },
    [busy, files, maxFiles]
  )

  React.useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      if (mode !== "file" || busy) return
      const pasted = event.clipboardData?.files
      if (pasted?.length) {
        event.preventDefault()
        addFiles(pasted)
      }
    }
    window.addEventListener("paste", onPaste)
    return () => window.removeEventListener("paste", onPaste)
  }, [mode, busy, addFiles])

  function validate() {
    if (mode === "file") {
      if (files.length === 0) return "Add a file first"
      if (files.some((f) => f.size === 0)) return "Empty files can't be sent"
      if (tooBigFile)
        return `${tooBigFile.name} is over ${formatBytes(maxFileBytes)}, the limit for one file`
      if (overSize)
        return `Files add up to more than ${formatBytes(maxDropBytes)}`
    } else if (!text.trim()) {
      return "Write or paste something first"
    }
    if (password && password.length < Config.limits.minPasswordLength) {
      return `Password needs at least ${Config.limits.minPasswordLength} characters`
    }
    return null
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (busy) return
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }

    setError(null)
    setPhase({ kind: "creating" })

    let created: Awaited<ReturnType<typeof api.createDrop>> | null = null

    try {
      const common = {
        expiry,
        maxDownloads,
        password: password || undefined,
      }

      created = await api.createDrop(
        mode === "text"
          ? { ...common, type: "text", text, language }
          : {
              ...common,
              type: "file",
              files: await Promise.all(files.map(fileMetadata)),
            }
      )

      if (mode === "file") {
        const loaded = files.map(() => 0)
        setPhase({ kind: "uploading", percent: 0 })

        // Let all writes finish before deleting a failed batch.
        const results = await Promise.allSettled(
          files.map((file, i) =>
            uploadWithProgress(created!.uploads[i], file, (bytes) => {
              loaded[i] = bytes
              const sum = loaded.reduce((a, b) => a + b, 0)
              setPhase({
                kind: "uploading",
                percent: Math.min(99, Math.round((sum / totalSize) * 100)),
              })
            })
          )
        )

        const failed = results.find((result) => result.status === "rejected")
        if (failed) throw failed.reason

        setPhase({ kind: "finishing" })
        await api.finalizeDrop(created.code, created.destroyToken)
      }

      saveSenderTicket({
        code: created.code,
        destroyToken: created.destroyToken,
        expiresAt: created.expiresAt,
        maxDownloads: created.maxDownloads,
        type: mode,
        label:
          mode === "file"
            ? files.length === 1
              ? files[0].name
              : `${files[0].name} and ${pluralize(files.length - 1, "more file")}`
            : language === "plaintext"
              ? "Text note"
              : `${LANGUAGES.find((l) => l.value === language)?.label} snippet`,
        passwordProtected: Boolean(password),
        createdAt: new Date().toISOString(),
      })

      router.push(`/sent/${created.code}`)
    } catch (err) {
      if (created) {
        api.destroyDrop(created.code, created.destroyToken).catch(() => {})
      }
      setError(
        err instanceof RequestError ? err.message : "Something went wrong"
      )
      setPhase({ kind: "idle" })
    }
  }

  const submitLabel =
    phase.kind === "creating"
      ? mode === "file"
        ? "Checking files"
        : "Creating drop"
      : phase.kind === "uploading"
        ? `Uploading ${phase.percent}%`
        : phase.kind === "finishing"
          ? "Checking upload"
          : "Create drop"

  return (
    <form
      onSubmit={onSubmit}
      className={cn("border bg-card", className)}
      aria-busy={busy}
    >
      <div className="flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6">
        <Segmented
          label="What to send"
          value={mode}
          onChange={(v) => {
            if (busy) return
            setMode(v)
            setError(null)
          }}
          options={modeOptions}
          className="w-full sm:w-auto sm:auto-cols-auto"
        />
        <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
          {mode === "file"
            ? perFileCap
              ? `${formatBytes(maxFileBytes)} a file, ${formatBytes(maxDropBytes)} total`
              : `Up to ${formatBytes(maxDropBytes)}`
            : `${text.length.toLocaleString("en-US")} chars`}
        </span>
      </div>

      <div className="flex flex-col gap-6 p-4 sm:p-6">
        <Swap id={mode} rise={false}>
          {mode === "file" ? (
            <div className="flex flex-col gap-3">
              <div
                role="button"
                tabIndex={0}
                aria-label="Choose files"
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    inputRef.current?.click()
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  addFiles(e.dataTransfer.files)
                }}
                className={cn(
                  "flex min-h-40 flex-col items-center justify-center gap-3 border border-dashed px-4 py-10 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  dragging
                    ? "border-primary bg-primary/5"
                    : "border-input hover:bg-muted/60"
                )}
              >
                <UploadIcon
                  className="size-5 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <div className="flex flex-col gap-1">
                  <p className="text-sm">
                    Drop files here or{" "}
                    <span className="font-medium text-accent-ink underline-offset-4 hover:underline">
                      browse
                    </span>
                  </p>
                  <p className="text-caption text-muted-foreground">
                    PDFs, images, archives, code. You can also paste a
                    screenshot.
                  </p>
                </div>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  disabled={busy}
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => {
                    addFiles(e.target.files)
                    e.target.value = ""
                  }}
                />
              </div>

              {uploadQuota && (
                <p className="text-caption text-muted-foreground">
                  Each network can send up to {uploadQuota.maxFiles} files
                  totaling {formatBytes(uploadQuota.maxBytes)} every{" "}
                  {uploadQuota.windowMs / 60000} minutes. Executable files are
                  blocked.
                </p>
              )}

              <AnimatePresence initial={false}>
                {files.length > 0 && (
                  <motion.ul
                    className="divide-y overflow-hidden border"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <AnimatePresence initial={false}>
                      {files.map((file, index) => (
                        <motion.li
                          key={`${file.name}-${file.size}-${file.lastModified}`}
                          layout="position"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 44 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{
                            duration: 0.2,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="flex items-center gap-3 overflow-hidden pr-1.5 pl-3"
                        >
                          <FileIcon
                            className="size-4 shrink-0 text-muted-foreground"
                            strokeWidth={1.5}
                          />
                          <span className="min-w-0 flex-1 truncate text-sm">
                            {file.name}
                          </span>
                          <span
                            className={cn(
                              "font-mono text-xs",
                              file.size > maxFileBytes
                                ? "text-destructive"
                                : "text-muted-foreground"
                            )}
                          >
                            {formatBytes(file.size)}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={busy}
                            aria-label={`Remove ${file.name}`}
                            onClick={() => {
                              setError(null)
                              setFiles((f) => f.filter((_, i) => i !== index))
                            }}
                          >
                            <XIcon strokeWidth={1.5} />
                          </Button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                    <motion.li
                      layout="position"
                      className="flex h-9 items-center justify-between px-3 font-mono text-xs text-muted-foreground"
                    >
                      <span>{pluralize(files.length, "file")}</span>
                      <span className={cn(overSize && "text-destructive")}>
                        {formatBytes(totalSize)} of {formatBytes(maxDropBytes)}
                      </span>
                    </motion.li>
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Textarea
                aria-label="Note or code"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste a link, a note or some code"
                spellCheck={language === "plaintext"}
                maxLength={maxTextLength}
                className="min-h-56 resize-y px-3 py-2.5 font-mono text-caption leading-5 md:text-caption"
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-caption text-muted-foreground">
                  Highlight as
                </span>
                <Select
                  items={languageItems}
                  value={language}
                  onValueChange={(v) => v && setLanguage(v as LanguageValue)}
                >
                  <SelectTrigger className="h-8 max-w-full min-w-36 text-caption">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languageItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </Swap>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <FieldLabel>Burns after</FieldLabel>
            <Segmented
              label="Expires after"
              value={expiry}
              onChange={setExpiry}
              options={expiryOptions}
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel>Can be opened</FieldLabel>
            <Segmented
              label="Number of opens"
              value={maxDownloads}
              onChange={setMaxDownloads}
              options={downloadOptions}
              className="w-full"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="drop-password" hint="Optional">
            Password
          </FieldLabel>
          <PasswordInput
            id="drop-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={Config.limits.maxPasswordLength}
            placeholder="Asked for before opening"
          />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              key={error}
              role="alert"
              className="min-w-0 text-caption [overflow-wrap:anywhere] text-destructive"
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
        <Button
          type="submit"
          disabled={busy}
          className="relative h-11 overflow-hidden px-5 text-sm disabled:opacity-100 sm:ml-auto sm:min-w-40"
        >
          {phase.kind === "uploading" && (
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-left bg-white/15 transition-transform duration-200"
              style={{ transform: `scaleX(${phase.percent / 100})` }}
            />
          )}
          <span className="relative">{submitLabel}</span>
        </Button>
      </div>
    </form>
  )
}
