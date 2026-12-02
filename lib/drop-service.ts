import "server-only"

import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto"
import { Config } from "@/config"
import type { TClaimResponse, TCreateDropResponse, TDropMeta } from "@/types"
import bcrypt from "bcryptjs"

import { ApiError } from "@/lib/api-response"
import { highlightCode } from "@/lib/highlight"
import { DropModel, type DropDocument } from "@/lib/models/drop.model"
import { connectToDatabase } from "@/lib/mongodb"
import { hitRateLimit, peekRateLimit } from "@/lib/rate-limit"
import type { CreateDropInput } from "@/lib/schema"
import { getStorage, type StoredFile } from "@/lib/storage"

const BCRYPT_ROUNDS = 10
const PIN_ATTEMPTS = 8

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

function generatePin() {
  return randomInt(0, 1_000_000).toString().padStart(6, "0")
}

function failedKey(ip: string) {
  return `fail:${ip}`
}

/** Blocks an IP that has guessed too many PINs or passwords */
async function assertNotLockedOut(ip: string) {
  const state = await peekRateLimit(
    failedKey(ip),
    Config.rateLimit.failedAttempts
  )

  if (state.blocked) {
    throw new ApiError(
      429,
      "Too many wrong codes from this network. Wait a few minutes.",
      state.retryAfter
    )
  }
}

async function recordFailure(ip: string) {
  await hitRateLimit(failedKey(ip), Config.rateLimit.failedAttempts)
}

function activeFilter(code: string) {
  return { code, status: "ready", expiresAt: { $gt: new Date() } } as const
}

function toMeta(drop: DropDocument): TDropMeta {
  const files = drop.files.map(({ name, size, contentType }) => ({
    name,
    size,
    contentType,
  }))

  return {
    code: drop.code,
    type: drop.type as TDropMeta["type"],
    language: drop.language ?? null,
    files,
    totalSize: files.reduce((sum, f) => sum + f.size, 0),
    passwordProtected: Boolean(drop.passwordHash),
    maxDownloads: drop.maxDownloads,
    downloadCount: drop.downloadCount,
    remainingDownloads: Math.max(0, drop.maxDownloads - drop.downloadCount),
    expiresAt: drop.expiresAt.toISOString(),
    createdAt: drop.createdAt.toISOString(),
  }
}

export async function createDrop(
  input: CreateDropInput,
  ip: string
): Promise<TCreateDropResponse> {
  await connectToDatabase()

  const createLimit = await hitRateLimit(
    `create:${ip}`,
    Config.rateLimit.creates
  )
  if (createLimit.blocked) {
    throw new ApiError(
      429,
      "This network has made a lot of drops. Try again later.",
      createLimit.retryAfter
    )
  }

  const expiry = Config.expiryOptions.find((o) => o.value === input.expiry)!
  const expiresAt = new Date(Date.now() + expiry.ms)
  const destroyToken = randomBytes(32).toString("base64url")
  const passwordHash = input.password
    ? await bcrypt.hash(input.password, BCRYPT_ROUNDS)
    : null

  if (input.type === "file") {
    const { maxFileBytes } = getStorage()
    const tooBig = input.files.find((f) => f.size > maxFileBytes)
    if (tooBig) {
      throw new ApiError(
        413,
        `${tooBig.name} is over ${Math.floor(maxFileBytes / 1024 / 1024)} MB, the limit for one file`
      )
    }
  }

  const dropId = randomUUID()
  const files: StoredFile[] =
    input.type === "file"
      ? input.files.map((file) => ({
          key: `drops/${dropId}/${randomUUID()}`,
          name: file.name,
          size: file.size,
          contentType: file.contentType || "application/octet-stream",
        }))
      : []

  const isText = input.type === "text"
  const base = {
    type: input.type,
    text: isText ? input.text : null,
    language: isText ? input.language : null,
    files,
    passwordHash,
    maxDownloads: input.maxDownloads,
    destroyTokenHash: hashToken(destroyToken),
    // Text is ready at once; files wait for the browser to finish uploading
    status: (isText ? "ready" : "pending") as "ready" | "pending",
    expiresAt,
    purgeAt: isText
      ? expiresAt
      : new Date(Date.now() + Config.uploadUrlTtlSeconds * 1000),
  }

  let code: string | null = null

  for (let attempt = 0; attempt < PIN_ATTEMPTS && !code; attempt++) {
    const candidate = generatePin()
    try {
      await DropModel.create({ ...base, code: candidate })
      code = candidate
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error
    }
  }

  if (!code) {
    throw new ApiError(503, "Couldn't find a free code. Try again.")
  }

  const storage = getStorage()
  const uploads = await Promise.all(
    files.map((file) => storage.createUploadTarget(file))
  )

  return {
    code,
    destroyToken,
    expiresAt: expiresAt.toISOString(),
    maxDownloads: input.maxDownloads,
    uploads,
  }
}

/** Marks a file drop claimable once every object is in storage at the declared size */
export async function finalizeDrop(code: string, destroyToken: string) {
  await connectToDatabase()

  const drop = await DropModel.findOne({
    code,
    status: "pending",
    destroyTokenHash: hashToken(destroyToken),
  })

  if (!drop) throw new ApiError(404, "This drop is gone or already finished")

  const storage = getStorage()
  const sizes = await Promise.all(drop.files.map((f) => storage.getSize(f.key)))
  const mismatch = drop.files.some((f, i) => sizes[i] !== f.size)

  if (mismatch) {
    await storage.deleteMany(drop.files.map((f) => f.key))
    await drop.deleteOne()
    throw new ApiError(400, "An upload didn't finish. Start the drop again.")
  }

  drop.status = "ready"
  drop.purgeAt = drop.expiresAt
  await drop.save()
}

export async function getDropMeta(code: string, ip: string) {
  await connectToDatabase()
  await assertNotLockedOut(ip)

  const drop = await DropModel.findOne(activeFilter(code)).select(
    "+passwordHash"
  )

  if (!drop) {
    await recordFailure(ip)
    return null
  }

  return toMeta(drop)
}

export async function claimDrop(
  code: string,
  password: string | undefined,
  ip: string
): Promise<TClaimResponse> {
  await connectToDatabase()
  await assertNotLockedOut(ip)

  const current = await DropModel.findOne(activeFilter(code)).select(
    "+passwordHash"
  )

  if (!current) {
    await recordFailure(ip)
    throw new ApiError(404, "This drop has expired or been destroyed")
  }

  if (current.passwordHash) {
    const ok = password
      ? await bcrypt.compare(password, current.passwordHash)
      : false
    if (!ok) {
      await recordFailure(ip)
      throw new ApiError(401, password ? "Wrong password" : "Password needed")
    }
  }

  // Atomic: two receivers racing for the last download can't both win
  const claimed = await DropModel.findOneAndUpdate(
    {
      ...activeFilter(code),
      $expr: { $lt: ["$downloadCount", "$maxDownloads"] },
    },
    { $inc: { downloadCount: 1 } },
    { returnDocument: "after" }
  ).select("+text")

  if (!claimed) {
    throw new ApiError(404, "This drop has expired or been destroyed")
  }

  const remainingDownloads = Math.max(
    0,
    claimed.maxDownloads - claimed.downloadCount
  )
  const usedUp = remainingDownloads === 0

  if (claimed.type === "text") {
    if (usedUp) await DropModel.deleteOne({ _id: claimed._id })

    const text = claimed.text ?? ""
    return {
      type: "text",
      text,
      language: claimed.language ?? null,
      html: await highlightCode(text, claimed.language ?? null),
      remainingDownloads,
    }
  }

  const storage = getStorage()
  const files = await Promise.all(
    claimed.files.map(async (file) => ({
      name: file.name,
      size: file.size,
      contentType: file.contentType,
      url: await storage.createDownloadUrl(file),
    }))
  )

  if (usedUp) {
    // Hidden at once; objects stay only until the download links lapse
    await DropModel.updateOne(
      { _id: claimed._id },
      {
        status: "burned",
        purgeAt: new Date(
          Date.now() + (Config.downloadUrlTtlSeconds + 60) * 1000
        ),
      }
    )
  }

  return { type: "file", files, remainingDownloads }
}

export async function destroyDrop(
  code: string,
  destroyToken: string,
  ip: string
) {
  await connectToDatabase()
  await assertNotLockedOut(ip)

  const drop = await DropModel.findOne({
    code,
    destroyTokenHash: hashToken(destroyToken),
  })

  if (!drop) {
    await recordFailure(ip)
    throw new ApiError(404, "This drop is already gone")
  }

  await getStorage().deleteMany(drop.files.map((f) => f.key))
  await drop.deleteOne()
}

/** Deletes drops past purgeAt together with their stored objects */
export async function purgeExpiredDrops(batchSize = 200) {
  await connectToDatabase()

  const now = new Date()
  // Past expiry is purgeable even if purgeAt was left later, except burned
  // drops, whose download links may still be in use until purgeAt
  const due = await DropModel.find({
    $or: [
      { purgeAt: { $lte: now } },
      { expiresAt: { $lte: now }, status: { $ne: "burned" } },
    ],
  })
    .limit(batchSize)
    .lean()

  if (due.length === 0) return 0

  const storage = getStorage()
  const keys = due.flatMap((d) => d.files.map((f) => f.key))

  for (let i = 0; i < keys.length; i += 1000) {
    await storage.deleteMany(keys.slice(i, i + 1000))
  }

  await DropModel.deleteMany({ _id: { $in: due.map((d) => d._id) } })

  return due.length
}
