import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"

import { env } from "@/lib/env"

/**
 * Short-lived links to /api/storage, signed with APP_SECRET. Used for
 * local-disk uploads and for downloads that the app streams itself.
 * Every query value is covered by the signature, so a link can't be
 * edited to change the file name or content type it serves.
 */
export type StorageOperation = "put" | "get"

function sign(
  op: StorageOperation,
  key: string,
  exp: number,
  extra: Record<string, string>
) {
  const extras = Object.keys(extra)
    .sort()
    .map((k) => `${k}=${extra[k]}`)
    .join("\n")

  return createHmac("sha256", env.appSecret)
    .update(`${op}\n${key}\n${exp}\n${extras}`)
    .digest("base64url")
}

export function signedStorageUrl(
  op: StorageOperation,
  key: string,
  ttlSeconds: number,
  extra: Record<string, string> = {}
) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const params = new URLSearchParams({
    ...extra,
    op,
    exp: String(exp),
    sig: sign(op, key, exp, extra),
  })
  return `/api/storage/${key}?${params}`
}

/** Returns the signed extra values when the link is valid, else null */
export function verifyStorageUrl(
  op: StorageOperation,
  key: string,
  searchParams: URLSearchParams
) {
  const exp = Number(searchParams.get("exp"))
  const sig = searchParams.get("sig") ?? ""

  if (searchParams.get("op") !== op) return null
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return null

  const extra: Record<string, string> = {}
  for (const [k, v] of searchParams) {
    if (k !== "op" && k !== "exp" && k !== "sig") extra[k] = v
  }

  const expected = Buffer.from(sign(op, key, exp, extra))
  const given = Buffer.from(sig)

  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null
  }

  return extra
}

/** Download link for drivers whose files are streamed through the app */
export function proxiedDownloadUrl(
  key: string,
  name: string,
  contentType: string,
  ttlSeconds: number
) {
  return signedStorageUrl("get", key, ttlSeconds, { name, type: contentType })
}
