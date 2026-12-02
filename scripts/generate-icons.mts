/**
 * Renders the app icon set from lib/brand/mark.ts.
 * Run: node scripts/generate-icons.mts
 */
import { writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

import { appIconSvg } from "../lib/brand/mark.ts"

const root = path.resolve(import.meta.dirname, "..")
const out = (p: string) => path.join(root, p)

const rounded = Buffer.from(appIconSvg({ rounded: true }))
// Platforms that mask icons themselves (iOS, Android) get a square tile
const square = Buffer.from(appIconSvg({ rounded: false }))

const png = (svg: Buffer, size: number) =>
  sharp(svg, { density: 384 }).resize(size, size).png().toBuffer()

/** ICO container holding PNG images (supported by every current browser) */
function ico(images: { size: number; data: Buffer }[]) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)

  let offset = 6 + images.length * 16
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16)
    e.writeUInt8(size >= 256 ? 0 : size, 0)
    e.writeUInt8(size >= 256 ? 0 : size, 1)
    e.writeUInt8(0, 2)
    e.writeUInt8(0, 3)
    e.writeUInt16LE(1, 4)
    e.writeUInt16LE(32, 6)
    e.writeUInt32LE(data.length, 8)
    e.writeUInt32LE(offset, 12)
    offset += data.length
    return e
  })

  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)])
}

await writeFile(out("app/icon.svg"), appIconSvg({ rounded: true }))
await writeFile(out("app/apple-icon.png"), await png(square, 180))
await writeFile(out("public/icon-192.png"), await png(square, 192))
await writeFile(out("public/icon-512.png"), await png(square, 512))
await writeFile(
  out("app/favicon.ico"),
  ico(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({
        size,
        data: await png(rounded, size),
      }))
    )
  )
)

console.log("Icons written")
