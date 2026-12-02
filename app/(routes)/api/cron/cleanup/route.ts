import { ApiError, errorResponse, json } from "@/lib/api-response"
import { purgeExpiredDrops } from "@/lib/drop-service"
import { env } from "@/lib/env"

/** Scheduled purge of expired and used-up drops. Vercel Cron sends CRON_SECRET. */
export async function GET(request: Request) {
  try {
    const secret = env.cronSecret
    const auth = request.headers.get("authorization")

    if (env.isProd && (!secret || auth !== `Bearer ${secret}`)) {
      throw new ApiError(401, "Unauthorized")
    }

    let purged = 0
    let batch = 0

    do {
      batch = await purgeExpiredDrops()
      purged += batch
    } while (batch > 0 && purged < 5000)

    return json({ purged })
  } catch (error) {
    return errorResponse(error)
  }
}
