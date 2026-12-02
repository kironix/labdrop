import "server-only"

import { Config } from "@/config"

import { env } from "@/lib/env"

import { createCloudinaryDriver } from "./cloudinary"
import { createLocalDriver } from "./local"
import { createS3Driver } from "./s3"
import type { StorageDriver } from "./types"

let driver: StorageDriver | null = null

/** Cloudinary when configured, then S3, then local disk in development */
export function getStorage(): StorageDriver {
  if (driver) return driver

  if (env.cloudinary.cloudName) {
    driver = createCloudinaryDriver()
  } else if (env.s3.bucket) {
    driver = createS3Driver()
  } else if (env.isProd) {
    throw new Error(
      "No file storage configured. Set CLOUDINARY_* or S3_* variables. Local disk storage is only for development."
    )
  } else {
    driver = createLocalDriver()
  }

  return driver
}

/** Per-file limit for the UI. Never throws, so static pages can build without storage env. */
export function getMaxFileBytes() {
  try {
    return getStorage().maxFileBytes
  } catch {
    return Config.limits.maxDropBytes
  }
}

export * from "./types"
