import type { TUploadTarget } from "@/types"

export type StoredFile = {
  key: string
  name: string
  size: number
  contentType: string
}

export interface StorageDriver {
  readonly name: "s3" | "cloudinary" | "local"
  /** Largest single file this backend accepts */
  readonly maxFileBytes: number
  createUploadTarget(file: StoredFile): Promise<TUploadTarget>
  /** Size in bytes of the stored object, or null when it does not exist */
  getSize(key: string): Promise<number | null>
  createDownloadUrl(file: StoredFile): Promise<string>
  deleteMany(keys: string[]): Promise<void>
  /**
   * Streams a stored file. Only drivers whose downloads go through
   * /api/storage implement it; S3 hands out presigned URLs instead.
   */
  read?(key: string): Promise<{ body: ReadableStream; size: number } | null>
}

/** Keys are unguessable and never contain the original file name */
export const STORAGE_KEY_PATTERN =
  /^drops\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** RFC 6266 attachment header that keeps non-ASCII names intact */
export function contentDisposition(fileName: string) {
  const fallback = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "'")
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(fileName)}`
}
