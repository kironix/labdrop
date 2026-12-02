import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"
import { rm, stat } from "node:fs/promises"
import path from "node:path"

import { Config } from "@/config"

import { env } from "@/lib/env"

import { STORAGE_KEY_PATTERN, type StorageDriver } from "./types"

/**
 * Development driver: files live on local disk and the app signs its own
 * short-lived upload and download URLs. Used when no S3 bucket is configured.
 */
export const LOCAL_STORAGE_ROOT = path.join(process.cwd(), ".data", "uploads")

export type LocalOperation = "put" | "get"

function sign(op: LocalOperation, key: string, exp: number) {
  return createHmac("sha256", env.appSecret)
    .update(`${op}\n${key}\n${exp}`)
    .digest("base64url")
}

function signedUrl(op: LocalOperation, key: string, ttlSeconds: number) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const params = new URLSearchParams({
    op,
    exp: String(exp),
    sig: sign(op, key, exp),
  })
  return `/api/storage/${key}?${params}`
}

export function verifyLocalSignature(
  op: LocalOperation,
  key: string,
  searchParams: URLSearchParams
) {
  const exp = Number(searchParams.get("exp"))
  const sig = searchParams.get("sig") ?? ""

  if (searchParams.get("op") !== op) return false
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false

  const expected = Buffer.from(sign(op, key, exp))
  const given = Buffer.from(sig)

  return expected.length === given.length && timingSafeEqual(expected, given)
}

export function localPathFor(key: string) {
  if (!STORAGE_KEY_PATTERN.test(key)) {
    throw new Error("Invalid storage key")
  }
  return path.join(LOCAL_STORAGE_ROOT, key)
}

export function createLocalDriver(): StorageDriver {
  return {
    name: "local",

    async createUploadTarget(file) {
      return {
        url: signedUrl("put", file.key, Config.uploadUrlTtlSeconds),
        method: "PUT",
        headers: { "Content-Type": file.contentType },
      }
    },

    async getSize(key) {
      try {
        return (await stat(localPathFor(key))).size
      } catch {
        return null
      }
    },

    async createDownloadUrl(file) {
      const url = signedUrl("get", file.key, Config.downloadUrlTtlSeconds)
      const params = new URLSearchParams({
        name: file.name,
        type: file.contentType,
      })
      return `${url}&${params}`
    },

    async deleteMany(keys) {
      const dirs = new Set<string>()

      await Promise.all(
        keys.map(async (key) => {
          const file = localPathFor(key)
          dirs.add(path.dirname(file))
          await rm(file, { force: true })
        })
      )

      await Promise.all(
        [...dirs].map((dir) => rm(dir, { recursive: true, force: true }))
      )
    },
  }
}
