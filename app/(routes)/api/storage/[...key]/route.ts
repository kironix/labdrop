import { createReadStream, createWriteStream } from "node:fs"
import { mkdir, rm, stat } from "node:fs/promises"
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
import { localPathFor, verifyLocalSignature } from "@/lib/storage/local"

/**
 * Local-disk stand-in for S3 presigned URLs, used only in development
 * when no bucket is configured. Every request carries an HMAC signature.
 */
async function resolveKey(
  ctx: RouteContext<"/api/storage/[...key]">,
  op: "put" | "get",
  request: NextRequest
) {
  if (getStorage().name !== "local") throw new ApiError(404, "Not found")

  const key = (await ctx.params).key.join("/")

  if (!STORAGE_KEY_PATTERN.test(key)) throw new ApiError(404, "Not found")
  if (!verifyLocalSignature(op, key, request.nextUrl.searchParams)) {
    throw new ApiError(403, "This link has expired")
  }

  return key
}

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/storage/[...key]">
) {
  try {
    const key = await resolveKey(ctx, "put", request)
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
    const key = await resolveKey(ctx, "get", request)
    const file = localPathFor(key)
    const info = await stat(file).catch(() => null)

    if (!info) throw new ApiError(404, "This file is gone")

    const params = request.nextUrl.searchParams
    const name = params.get("name") || "download"
    const type = params.get("type") || "application/octet-stream"

    return new Response(
      Readable.toWeb(createReadStream(file)) as ReadableStream,
      {
        headers: {
          "Content-Type": type,
          "Content-Length": String(info.size),
          "Content-Disposition": contentDisposition(name),
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    )
  } catch (error) {
    return errorResponse(error)
  }
}
