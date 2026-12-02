import "server-only"

import { env } from "@/lib/env"

import { createLocalDriver } from "./local"
import { createS3Driver } from "./s3"
import type { StorageDriver } from "./types"

let driver: StorageDriver | null = null

export function getStorage(): StorageDriver {
  if (driver) return driver

  if (env.s3.bucket) {
    driver = createS3Driver()
  } else if (env.isProd) {
    throw new Error(
      "S3_BUCKET is not set. Local disk storage is only for development."
    )
  } else {
    driver = createLocalDriver()
  }

  return driver
}

export * from "./types"
