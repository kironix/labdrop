"use client"

import * as React from "react"

import { BRAND_CRIMSON, BRAND_INK, markSvg } from "@/lib/brand/mark"
import { cn } from "@/lib/utils"

/**
 * QR in the LabDrop style: rounded ink modules, square crimson finder
 * eyes that echo the square UI, and the ticket mark punched into the
 * middle. Error correction H keeps it scannable with the mark on top.
 */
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
      className={cn("shrink-0 bg-white", className)}
      style={{ width: size, height: size }}
    />
  )
}
