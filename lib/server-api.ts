import "server-only"

import { headers } from "next/headers"
import type { TApiError, TApiResponse } from "@/types"

const FORWARDED_HEADERS = ["x-forwarded-for", "x-real-ip", "user-agent"]

export class ServerApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

export function apiUrl(path: string) {
  const base = (process.env.API_URL ?? "http://localhost:8000").replace(
    /\/+$/,
    ""
  )
  return `${base}/api/v1${path}`
}

export async function serverApi<T>(
  path: string,
  init: RequestInit & { forwardClient?: boolean } = {}
): Promise<T> {
  const { forwardClient, ...rest } = init
  const outgoing = new Headers(rest.headers)

  if (forwardClient) {
    const incoming = await headers()
    for (const name of FORWARDED_HEADERS) {
      const value = incoming.get(name)
      if (value) outgoing.set(name, value)
    }
  }

  const res = await fetch(apiUrl(path), { ...rest, headers: outgoing })
  const body = (await res.json().catch(() => null)) as
    TApiResponse<T> | TApiError | null

  if (!res.ok || !body || !body.success) {
    throw new ServerApiError(
      res.status,
      body?.message ?? `API request failed with ${res.status}`
    )
  }

  return body.data
}
