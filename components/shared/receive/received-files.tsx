import * as React from "react"
import { Config } from "@/config"
import type { TClaimedFile } from "@/types"
import { formatBytes } from "@/utils"
import { ChevronDownIcon, DownloadIcon, FileIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

function previewKind(file: TClaimedFile) {
  const mime = file.contentType.split(";")[0].trim().toLowerCase()
  const name = file.name.toLowerCase()

  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf"
  if (
    mime.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp|avif|bmp|ico|svg|heic)$/.test(name)
  )
    return "image"
  if (mime.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogv)$/.test(name))
    return "video"
  if (
    mime.startsWith("audio/") ||
    /\.(mp3|ogg|m4a|wav|flac|aac|opus)$/.test(name)
  )
    return "audio"
  if (
    mime.startsWith("text/") ||
    /^application\/(json|xml|javascript|yaml)$/.test(mime) ||
    /\.(txt|log|md|csv|tsv|json|xml|ya?ml|toml|ini|sql|html?|css|[cm]?[jt]sx?|py|java|c|cpp|h|rs|go|rb|php|sh)$/.test(
      name
    )
  )
    return "text"
  return null
}

type PreviewKind = NonNullable<ReturnType<typeof previewKind>>

export function ReceivedFiles({ files }: { files: TClaimedFile[] }) {
  const [active, setActive] = React.useState(() =>
    files.findIndex((file) => previewKind(file) !== null)
  )

  return (
    <div className="border bg-card">
      <ul className="divide-y">
        {files.map((file, index) => {
          const kind = previewKind(file)
          const expanded = index === active
          const label = (
            <>
              <FileIcon
                className="size-4 shrink-0 text-muted-foreground"
                strokeWidth={1.5}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm" title={file.name}>
                  {file.name}
                </span>
                <span className="block text-caption text-muted-foreground">
                  {formatBytes(file.size)}
                  {!kind && " · No preview available"}
                </span>
              </span>
            </>
          )

          return (
            <li key={file.url}>
              <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
                {kind && files.length > 1 ? (
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 scroll-mt-20 items-center gap-3 text-left hover:text-accent-ink focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`${expanded ? "Hide preview of" : "Preview"} ${file.name}`}
                    aria-expanded={expanded}
                    onClick={(event) => {
                      const button = event.currentTarget
                      setActive(expanded ? -1 : index)
                      // The previous preview may have collapsed above this row.
                      if (!expanded) {
                        requestAnimationFrame(() =>
                          button.scrollIntoView({ block: "start" })
                        )
                      }
                    }}
                  >
                    {label}
                    <ChevronDownIcon
                      className={cn(
                        "size-4 shrink-0 transition-transform",
                        expanded && "rotate-180"
                      )}
                    />
                  </button>
                ) : (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {label}
                  </div>
                )}
                <a
                  href={file.url}
                  download={file.name}
                  aria-label={`Download ${file.name}`}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 gap-2 px-3 text-caption"
                  )}
                >
                  <DownloadIcon strokeWidth={1.5} />
                  Download
                </a>
              </div>
              {expanded && kind && <FilePreview file={file} kind={kind} />}
            </li>
          )
        })}
      </ul>
      <p className="border-t px-4 py-3 text-caption text-muted-foreground sm:px-6">
        File links expire {Config.downloadUrlTtlSeconds / 60} minutes after
        opening.
      </p>
    </div>
  )
}

const loading = (
  <p role="status" className="p-4 text-sm text-muted-foreground">
    Loading preview…
  </p>
)

const unavailable = (
  <p
    role="status"
    className="px-4 py-6 text-center text-sm text-muted-foreground"
  >
    Preview unavailable. You can still try downloading this file.
  </p>
)

function FilePreview({
  file,
  kind,
}: {
  file: TClaimedFile
  kind: PreviewKind
}) {
  const [failed, setFailed] = React.useState(false)
  const [imageLoaded, setImageLoaded] = React.useState(false)
  const media = {
    src: file.url,
    onError: () => setFailed(true),
    crossOrigin: "anonymous" as const,
  }

  return (
    <div className="border-t bg-muted/40">
      {failed ? (
        unavailable
      ) : kind === "image" ? (
        <>
          {!imageLoaded && loading}
          {/* eslint-disable-next-line @next/next/no-img-element -- Keep private URLs out of the image optimizer. */}
          <img
            {...media}
            alt={file.name}
            onLoad={() => setImageLoaded(true)}
            className={cn(
              "mx-auto max-h-[65svh] max-w-full object-contain",
              !imageLoaded && "hidden"
            )}
          />
        </>
      ) : kind === "video" ? (
        <video
          {...media}
          aria-label={file.name}
          controls
          playsInline
          preload="metadata"
          className="max-h-[65svh] w-full bg-black"
        />
      ) : kind === "audio" ? (
        <div className="p-4">
          <audio
            {...media}
            aria-label={file.name}
            controls
            preload="metadata"
            className="w-full"
          />
        </div>
      ) : (
        <DocumentPreview file={file} kind={kind} />
      )}
    </div>
  )
}

const textLimit = 64 * 1024

function DocumentPreview({
  file,
  kind,
}: {
  file: TClaimedFile
  kind: "text" | "pdf"
}) {
  const [content, setContent] = React.useState<string | null>(null)
  const [failed, setFailed] = React.useState(false)

  React.useEffect(() => {
    const controller = new AbortController()
    let objectUrl: string | undefined

    async function load() {
      if (kind === "pdf" && !navigator.pdfViewerEnabled)
        throw new Error("No PDF viewer")
      const response = await fetch(file.url, {
        signal: controller.signal,
        cache: "no-store",
        headers:
          kind === "text" && file.size > textLimit
            ? { Range: `bytes=0-${textLimit - 1}` }
            : undefined,
      })
      if (!response.ok) throw new Error("Preview request failed")
      const blob = await response.blob()
      controller.signal.throwIfAborted()

      if (kind === "text") {
        // Render markup and code as text, never as an executable document.
        const text = await blob.slice(0, textLimit).text()
        if (!controller.signal.aborted) setContent(text)
      } else {
        const header = await blob.slice(0, 5).text()
        if (header !== "%PDF-") throw new Error("Invalid PDF")
        controller.signal.throwIfAborted()
        objectUrl = URL.createObjectURL(
          blob.slice(0, blob.size, "application/pdf")
        )
        setContent(objectUrl)
      }
    }

    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [file.url, file.size, kind])

  if (failed) return unavailable
  if (content === null) return loading
  if (kind === "pdf")
    return (
      <iframe
        src={`${content}#navpanes=0`}
        title={file.name}
        className="h-[65svh] w-full"
      />
    )

  return (
    <>
      <pre
        tabIndex={0}
        className="max-h-[60svh] overflow-auto p-4 font-mono text-caption leading-5 whitespace-pre"
      >
        {content}
      </pre>
      {file.size > textLimit && (
        <p className="border-t p-3 text-caption text-muted-foreground">
          Showing the first {formatBytes(textLimit)}.
        </p>
      )}
    </>
  )
}
