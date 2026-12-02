import type {
  TApiError,
  TClaimResponse,
  TCreateDropResponse,
  TDropMeta,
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

  const body = (await res.json().catch(() => null)) as T | TApiError | null

  if (!res.ok) {
    throw new RequestError(
      res.status,
      (body as TApiError | null)?.message ?? "Something went wrong"
    )
  }

  return body as T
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
    return request<TClaimResponse>(`/api/drops/${code}/claim`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(password ? { password } : {}),
    })
  },

  destroyDrop(code: string, destroyToken: string) {
    return request<void>(`/api/drops/${code}`, {
      method: "DELETE",
      headers: { "x-destroy-token": destroyToken },
    })
  },
}

/** PUT with progress, which fetch can't report */
export function uploadWithProgress(
  target: { url: string; method: string; headers: Record<string, string> },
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
        : reject(new RequestError(xhr.status, `Upload of ${file.name} failed`))
    xhr.onerror = () =>
      reject(new RequestError(0, `Upload of ${file.name} failed`))
    xhr.send(file)
  })
}
