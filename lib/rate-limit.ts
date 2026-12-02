import "server-only"

import { RateLimitModel } from "@/lib/models/rate-limit.model"
import { connectToDatabase } from "@/lib/mongodb"

type Rule = { limit: number; windowMs: number }

export type RateLimitState = {
  blocked: boolean
  retryAfter: number
}

function secondsUntil(date: Date) {
  return Math.max(1, Math.ceil((date.getTime() - Date.now()) / 1000))
}

/** Reads the window without counting anything */
export async function peekRateLimit(
  key: string,
  rule: Rule
): Promise<RateLimitState> {
  await connectToDatabase()

  const doc = await RateLimitModel.findOne({
    key,
    resetAt: { $gt: new Date() },
  }).lean()

  if (!doc || doc.count < rule.limit) {
    return { blocked: false, retryAfter: 0 }
  }

  return { blocked: true, retryAfter: secondsUntil(doc.resetAt) }
}

/**
 * Counts one hit in a fixed window and reports whether the caller is now
 * over the limit. Atomic, so parallel requests can't slip past it.
 */
export async function hitRateLimit(
  key: string,
  rule: Rule
): Promise<RateLimitState> {
  await connectToDatabase()

  const now = new Date()
  const nextReset = new Date(now.getTime() + rule.windowMs)
  const windowOpen = { $gt: ["$resetAt", now] }

  const doc = await RateLimitModel.collection.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          count: {
            $cond: [windowOpen, { $add: ["$count", 1] }, 1],
          },
          resetAt: { $cond: [windowOpen, "$resetAt", nextReset] },
        },
      },
    ],
    { upsert: true, returnDocument: "after" }
  )

  const count = (doc?.count as number | undefined) ?? 1
  const resetAt = (doc?.resetAt as Date | undefined) ?? nextReset

  return {
    blocked: count > rule.limit,
    retryAfter: secondsUntil(resetAt),
  }
}
