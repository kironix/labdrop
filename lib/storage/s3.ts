import "server-only"

import { Config } from "@/config"
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

import { env } from "@/lib/env"

import { contentDisposition, type StorageDriver } from "./types"

export function createS3Driver(): StorageDriver {
  const bucket = env.s3.bucket!
  const client = new S3Client({
    region: env.s3.region,
    endpoint: env.s3.endpoint,
    forcePathStyle: Boolean(env.s3.endpoint),
    credentials:
      env.s3.accessKeyId && env.s3.secretAccessKey
        ? {
            accessKeyId: env.s3.accessKeyId,
            secretAccessKey: env.s3.secretAccessKey,
          }
        : undefined,
  })

  return {
    name: "s3",
    maxFileBytes: Config.limits.maxDropBytes,

    async createUploadTarget(file) {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: file.key,
        ContentType: file.contentType,
        ContentLength: file.size,
      })

      const url = await getSignedUrl(client, command, {
        expiresIn: Config.uploadUrlTtlSeconds,
        // Bind type and size into the signature so the client can't swap them
        signableHeaders: new Set(["content-type", "content-length"]),
      })

      return {
        url,
        method: "PUT",
        headers: { "Content-Type": file.contentType },
      }
    },

    async getSize(key) {
      try {
        const head = await client.send(
          new HeadObjectCommand({ Bucket: bucket, Key: key })
        )
        return head.ContentLength ?? null
      } catch (error) {
        const status = (error as { $metadata?: { httpStatusCode?: number } })
          .$metadata?.httpStatusCode
        if (status === 404) return null
        throw error
      }
    },

    async createDownloadUrl(file) {
      return getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: file.key,
          ResponseContentDisposition: contentDisposition(file.name),
          ResponseContentType: file.contentType,
        }),
        { expiresIn: Config.downloadUrlTtlSeconds }
      )
    },

    async deleteMany(keys) {
      if (keys.length === 0) return

      await client.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true },
        })
      )
    },
  }
}
