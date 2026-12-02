import "server-only"

import { Config } from "@/config"
import { v2 as cloudinary } from "cloudinary"

import { env } from "@/lib/env"

import { proxiedDownloadUrl } from "./signing"
import type { StorageDriver } from "./types"

/**
 * Files are uploaded straight from the browser as Cloudinary "raw"
 * resources with type "authenticated", so they have no public URL.
 * Downloads are streamed through /api/storage from a short-lived
 * private download link, which keeps the original file name.
 */
const RESOURCE = { resource_type: "raw", type: "authenticated" } as const

export function createCloudinaryDriver(): StorageDriver {
  const cloudName = env.cloudinary.cloudName!
  const apiKey = env.cloudinary.apiKey
  const apiSecret = env.cloudinary.apiSecret

  if (!apiKey || !apiSecret) {
    throw new Error(
      "CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are required with CLOUDINARY_CLOUD_NAME"
    )
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  })

  const publicId = (key: string) => `${env.cloudinary.folder}/${key}`

  return {
    name: "cloudinary",
    maxFileBytes: Math.min(
      env.cloudinary.maxFileBytes,
      Config.limits.maxDropBytes
    ),

    async createUploadTarget(file) {
      const params = {
        public_id: publicId(file.key),
        type: RESOURCE.type,
        timestamp: Math.floor(Date.now() / 1000),
        overwrite: "false",
      }
      const signature = cloudinary.utils.api_sign_request(params, apiSecret)

      return {
        url: `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
        method: "POST",
        headers: {},
        fields: {
          ...Object.fromEntries(
            Object.entries(params).map(([k, v]) => [k, String(v)])
          ),
          api_key: apiKey,
          signature,
        },
      }
    },

    async getSize(key) {
      try {
        const res = await cloudinary.api.resource(publicId(key), RESOURCE)
        return typeof res.bytes === "number" ? res.bytes : null
      } catch (error) {
        const status = (error as { error?: { http_code?: number } }).error
          ?.http_code
        if (status === 404) return null
        throw error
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
      const url = cloudinary.utils.private_download_url(publicId(key), "", {
        ...RESOURCE,
        expires_at: Math.floor(Date.now() / 1000) + 60,
      })
      const res = await fetch(url, { cache: "no-store" })

      if (res.status === 404) return null
      if (!res.ok || !res.body) {
        throw new Error(`Cloudinary download failed with ${res.status}`)
      }

      const size = Number(res.headers.get("content-length"))
      return {
        body: res.body,
        size: Number.isFinite(size) && size > 0 ? size : -1,
      }
    },

    async deleteMany(keys) {
      // Admin API takes up to 100 public IDs per call
      for (let i = 0; i < keys.length; i += 100) {
        await cloudinary.api.delete_resources(
          keys.slice(i, i + 100).map(publicId),
          { ...RESOURCE, invalidate: true }
        )
      }
    },
  }
}
