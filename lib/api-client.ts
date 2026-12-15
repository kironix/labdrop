import type {
  TApiError,
  TApiResponse,
  TClaimResponse,
  TCreateDropResponse,
  TDropMeta,
  TUploadTarget,
} from "@/types"

import type { CreateDropInput } from "@/lib/schema"

export class RequestError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response

  try {
    res = await fetch(url, init)
  } catch {
    throw new RequestError(0, "No connection. Check the network and retry.")
  }

  if (res.status === 204) return undefined as T

  const body = (await res.json().catch(() => null)) as
    TApiResponse<T> | TApiError | null

  if (!res.ok || !body?.success) {
    const message = body?.message ?? "Something went wrong"
    const retryAfter = Number(
      res.headers.get("Retry-After") ??
        (body?.success === false ? body.retryAfter : undefined)
    )
    if (res.status === 429 && retryAfter > 0 && Number.isFinite(retryAfter)) {
      const minutes = Math.ceil(retryAfter / 60)
      const wait =
        retryAfter < 60
          ? `${retryAfter} second${retryAfter === 1 ? "" : "s"}`
          : `${minutes} minute${minutes === 1 ? "" : "s"}`
      throw new RequestError(res.status, `${message} Try again in ${wait}.`)
    }
    throw new RequestError(res.status, message)
  }

  return body.data
}

const jsonHeaders = { "Content-Type": "application/json" }

export const api = {
  createDrop(input: CreateDropInput) {
    return request<TCreateDropResponse>("/api/drops", {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(input),
    })
  },
  finalizeDrop(code: string, destroyToken: string) {
    return request<{ ok: true }>(`/api/drops/${code}/finalize`, {
      method: "POST",
      headers: { "x-destroy-token": destroyToken },
    })
  },
  getDrop(code: string) {
    return request<TDropMeta>(`/api/drops/${code}`, { cache: "no-store" })
  },
  claimDrop(code: string, password?: string) {
    return request<TClaimResponse & { resumeToken: string }>(
      `/api/drops/${code}/claim`,
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify(password ? { password } : {}),
      }
    )
  },
  resumeDrop(code: string, token: string, signal: AbortSignal) {
    return request<TClaimResponse>(`/api/drops/${code}/resume`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ token }),
      signal,
    })
  },
  destroyDrop(code: string, destroyToken: string) {
    return request<void>(`/api/drops/${code}`, {
      method: "DELETE",
      headers: { "x-destroy-token": destroyToken },
    })
  },
}

export function uploadWithProgress(
  target: TUploadTarget,
  file: File,
  onProgress: (loaded: number) => void
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(target.method, target.url)
    for (const [name, value] of Object.entries(target.headers)) {
      xhr.setRequestHeader(name, value)
    }
    xhr.upload.onprogress = (event) => onProgress(event.loaded)
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            new RequestError(
              xhr.status,
              `Upload of ${file.name} failed (HTTP ${xhr.status}). Try again.`
            )
          )
    xhr.onerror = () =>
      reject(
        new RequestError(
          0,
          `Could not reach file storage for ${file.name}. Check your connection and retry.`
        )
      )
    xhr.send(file)
  })
}
