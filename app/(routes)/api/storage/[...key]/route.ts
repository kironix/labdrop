import { createWriteStream } from "node:fs"
import { mkdir, rm } from "node:fs/promises"
import path from "node:path"
import { Readable, Transform } from "node:stream"
import { pipeline } from "node:stream/promises"
import type { NextRequest } from "next/server"
import { Config } from "@/config"

import { ApiError, errorResponse } from "@/lib/api-response"
import {
  contentDisposition,
  getStorage,
  STORAGE_KEY_PATTERN,
} from "@/lib/storage"
import { localPathFor } from "@/lib/storage/local"
import { verifyStorageUrl, type StorageOperation } from "@/lib/storage/signing"

/**
 * Signed links into storage. PUT is the local-disk stand-in for presigned
 * uploads (development only). GET streams a file for drivers that don't
 * hand out direct links (local disk, Cloudinary), with its real name.
 */
async function resolveKey(
  ctx: RouteContext<"/api/storage/[...key]">,
  op: StorageOperation,
  request: NextRequest
) {
  const key = (await ctx.params).key.join("/")

  if (!STORAGE_KEY_PATTERN.test(key)) throw new ApiError(404, "Not found")

  const signed = verifyStorageUrl(op, key, request.nextUrl.searchParams)
  if (!signed) throw new ApiError(403, "This link has expired")

  return { key, signed }
}

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/storage/[...key]">
) {
  try {
    if (getStorage().name !== "local") throw new ApiError(404, "Not found")

    const { key } = await resolveKey(ctx, "put", request)
    if (!request.body) throw new ApiError(400, "Empty upload")

    const file = localPathFor(key)
    await mkdir(path.dirname(file), { recursive: true })

    let written = 0
    const cap = new Transform({
      transform(chunk: Buffer, _enc, done) {
        written += chunk.length
        if (written > Config.limits.maxDropBytes) {
          done(new ApiError(413, "File is too large"))
        } else {
          done(null, chunk)
        }
      },
    })

    try {
      await pipeline(
        Readable.fromWeb(request.body as import("stream/web").ReadableStream),
        cap,
        createWriteStream(file)
      )
    } catch (error) {
      await rm(file, { force: true })
      throw error
    }

    return new Response(null, { status: 200 })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/storage/[...key]">
) {
  try {
    const storage = getStorage()
    if (!storage.read) throw new ApiError(404, "Not found")

    const { key, signed } = await resolveKey(ctx, "get", request)
    const file = await storage.read(key)

    if (!file) throw new ApiError(404, "This file is gone")

    const headers = new Headers({
      "Content-Type": signed.type || "application/octet-stream",
      "Content-Disposition": contentDisposition(signed.name || "download"),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    })
    if (file.size >= 0) headers.set("Content-Length", String(file.size))

    return new Response(file.body, { headers })
  } catch (error) {
    return errorResponse(error)
  }
}
