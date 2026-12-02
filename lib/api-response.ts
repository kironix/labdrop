import "server-only"

import { NextResponse } from "next/server"
import type { TApiError } from "@/types"
import * as z from "zod"

import { env } from "@/lib/env"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public retryAfter?: number
  ) {
    super(message)
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    const body: TApiError = { message: error.message }
    const headers = new Headers({ "Cache-Control": "no-store" })

    if (error.retryAfter) {
      body.retryAfter = error.retryAfter
      headers.set("Retry-After", String(error.retryAfter))
    }

    return NextResponse.json(body, { status: error.status, headers })
  }

  if (error instanceof z.ZodError) {
    return NextResponse.json<TApiError>(
      { message: error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    )
  }

  console.error(error)

  return NextResponse.json<TApiError>(
    { message: "Something went wrong on our side. Try again." },
    { status: 500 }
  )
}

export function json<T>(body: T, init?: ResponseInit) {
  const headers = new Headers(init?.headers)
  headers.set("Cache-Control", "no-store")
  return NextResponse.json(body, { ...init, headers })
}

export async function readJson(request: Request) {
  try {
    return await request.json()
  } catch {
    throw new ApiError(400, "Request body must be JSON")
  }
}

/**
 * Best-effort client IP for rate limiting. Forwarded headers are only
 * trusted behind a known proxy (Vercel, or TRUST_PROXY=true).
 */
export function getClientIp(source: Request | Headers) {
  const headers = source instanceof Headers ? source : source.headers

  if (env.trustProxy) {
    const forwarded = headers.get("x-forwarded-for")
    const first = forwarded?.split(",")[0]?.trim()
    if (first) return first

    const real = headers.get("x-real-ip")?.trim()
    if (real) return real
  }

  return "local"
}
