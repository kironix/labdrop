import type { NextRequest } from "next/server"

import {
  errorResponse,
  getClientIp,
  json,
  readJson,
} from "@/lib/api-response"
import { claimDrop } from "@/lib/drop-service"
import { claimDropSchema, pinSchema } from "@/lib/schema"

/**
 * Checks the password, counts one download and returns the text or
 * short-lived download links. The drop is removed once it is used up.
 */
export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/drops/[code]/claim">
) {
  try {
    const code = pinSchema.parse((await ctx.params).code)
    const { password } = claimDropSchema.parse(await readJson(request))

    return json(await claimDrop(code, password, getClientIp(request)))
  } catch (error) {
    return errorResponse(error)
  }
}
