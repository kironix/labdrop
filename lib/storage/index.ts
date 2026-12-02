import "server-only"

import { Config } from "@/config"

import { env } from "@/lib/env"

import { createCloudinaryDriver } from "./cloudinary"
import { createLocalDriver } from "./local"
import type { StorageDriver } from "./types"

let driver: StorageDriver | null = null

export function getStorage(): StorageDriver {
  if (driver) return driver

  if (env.cloudinary.cloudName) {
    driver = createCloudinaryDriver()
  } else if (env.isProd) {
    throw new Error(
      "No file storage configured. Set the CLOUDINARY_* variables. Local disk storage is only for development."
    )
  } else {
    driver = createLocalDriver()
  }

  return driver
}

export function getMaxFileBytes() {
  try {
    return getStorage().maxFileBytes
  } catch {
    return Config.limits.maxDropBytes
  }
}

export * from "./types"
