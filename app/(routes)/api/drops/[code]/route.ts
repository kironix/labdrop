import type { NextRequest } from "next/server"

import { ApiError, errorResponse, getClientIp, json } from "@/lib/api-response"
import { destroyDrop, getDropMeta } from "@/lib/drop-service"
import { pinSchema } from "@/lib/schema"

/** Drop metadata: type, file names and sizes, lock state, downloads left */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/drops/[code]">
) {
  try {
    const code = pinSchema.parse((await ctx.params).code)
    const meta = await getDropMeta(code, getClientIp(request))

    if (!meta) {
      throw new ApiError(404, "This drop has expired or been destroyed")
    }

    return json(meta)
  } catch (error) {
    return errorResponse(error)
  }
}

/** Sender destroys the drop early with the token from creation */
export async function DELETE(
  request: NextRequest,
  ctx: RouteContext<"/api/drops/[code]">
) {
  try {
    const code = pinSchema.parse((await ctx.params).code)
    const token = request.headers.get("x-destroy-token")

    if (!token) throw new ApiError(401, "Missing destroy token")

    await destroyDrop(code, token, getClientIp(request))

    return new Response(null, { status: 204 })
  } catch (error) {
    return errorResponse(error)
  }
}
