"use client"

import * as React from "react"

import { BRAND_CRIMSON, BRAND_INK, markSvg } from "@/lib/brand/mark"
import { cn } from "@/lib/utils"

export function BrandedQr({
  value,
  size = 160,
  label,
  className,
}: {
  value: string
  size?: number
  label: string
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [ready, setReady] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!value) return
    let cancelled = false

    import("qr-code-styling").then(({ default: QRCodeStyling }) => {
      const node = ref.current
      if (cancelled || !node) return

      const qr = new QRCodeStyling({
        type: "svg",
        width: size,
        height: size,
        margin: 0,
        data: value,
        qrOptions: { errorCorrectionLevel: "H" },
        backgroundOptions: { color: "#ffffff" },
        dotsOptions: { type: "rounded", color: BRAND_INK },
        cornersSquareOptions: { type: "square", color: BRAND_CRIMSON },
        cornersDotOptions: { type: "square", color: BRAND_CRIMSON },
        image: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
          markSvg(BRAND_CRIMSON, 64)
        )}`,
        imageOptions: {
          imageSize: 0.3,
          margin: 3,
          hideBackgroundDots: true,
        },
      })

      node.replaceChildren()
      qr.append(node)
      node.querySelector("svg")?.setAttribute("aria-hidden", "true")
      setReady(`${value}|${size}`)
    })

    return () => {
      cancelled = true
    }
  }, [value, size])

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-ready={ready === `${value}|${size}` || undefined}
      className={cn(
        "shrink-0 bg-white opacity-0 transition-opacity duration-300 data-ready:opacity-100",
        className
      )}
      style={{ width: size, height: size }}
    />
  )
}
