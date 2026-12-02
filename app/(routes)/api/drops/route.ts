import { after } from "next/server"

import { errorResponse, getClientIp, json, readJson } from "@/lib/api-response"
import { createDrop, purgeExpiredDrops } from "@/lib/drop-service"
import { createDropSchema } from "@/lib/schema"

export async function POST(request: Request) {
  try {
    const input = createDropSchema.parse(await readJson(request))
    const result = await createDrop(input, getClientIp(request))

    after(() => purgeExpiredDrops(50).catch(console.error))

    return json(result, { status: 201 })
  } catch (error) {
    return errorResponse(error)
  }
}
