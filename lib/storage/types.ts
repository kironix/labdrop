import type { TUploadTarget } from "@/types"

export type StoredFile = {
  key: string
  name: string
  size: number
  contentType: string
}

export interface StorageDriver {
  readonly name: "cloudinary" | "local"
  readonly maxFileBytes: number
  createUploadTarget(file: StoredFile): Promise<TUploadTarget>
  getSize(key: string): Promise<number | null>
  createDownloadUrl(file: StoredFile): Promise<string>
  deleteMany(keys: string[]): Promise<void>
  read(key: string): Promise<{ body: ReadableStream; size: number } | null>
}

export const STORAGE_KEY_PATTERN =
  /^drops\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export function contentDisposition(fileName: string) {
  const fallback = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "'")
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(fileName)}`
}
