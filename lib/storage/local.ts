import "server-only"

import { createReadStream } from "node:fs"
import { rm, stat } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { Config } from "@/config"

import { proxiedDownloadUrl, signedStorageUrl } from "./signing"
import { STORAGE_KEY_PATTERN, type StorageDriver } from "./types"

/**
 * Development driver: files live on local disk and the app signs its own
 * short-lived upload and download URLs. Used when no cloud storage is configured.
 */
export const LOCAL_STORAGE_ROOT = path.join(process.cwd(), ".data", "uploads")

export function localPathFor(key: string) {
  if (!STORAGE_KEY_PATTERN.test(key)) {
    throw new Error("Invalid storage key")
  }
  return path.join(LOCAL_STORAGE_ROOT, key)
}

export function createLocalDriver(): StorageDriver {
  return {
    name: "local",
    maxFileBytes: Config.limits.maxDropBytes,

    async createUploadTarget(file) {
      return {
        url: signedStorageUrl("put", file.key, Config.uploadUrlTtlSeconds),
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
      return proxiedDownloadUrl(
        file.key,
        file.name,
        file.contentType,
        Config.downloadUrlTtlSeconds
      )
    },

    async read(key) {
      const file = localPathFor(key)
      const info = await stat(file).catch(() => null)
      if (!info) return null

      return {
        body: Readable.toWeb(createReadStream(file)) as ReadableStream,
        size: info.size,
      }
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
