import type { NextRequest } from "next/server"

import { ApiError, errorResponse, json } from "@/lib/api-response"
import { finalizeDrop } from "@/lib/drop-service"
import { pinSchema } from "@/lib/schema"

/** Sender calls this after every file upload finished */
export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/drops/[code]/finalize">
) {
  try {
    const code = pinSchema.parse((await ctx.params).code)
    const token = request.headers.get("x-destroy-token")

    if (!token) throw new ApiError(401, "Missing destroy token")

    await finalizeDrop(code, token)

    return json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
