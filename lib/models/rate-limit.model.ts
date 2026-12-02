import "server-only"

import mongoose, { Model, Schema } from "mongoose"

const rateLimitSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true },
    resetAt: { type: Date, required: true },
  },
  { versionKey: false }
)

// Windows delete themselves once they end
rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 })

export type RateLimitDocument = {
  key: string
  count: number
  resetAt: Date
}

export const RateLimitModel: Model<RateLimitDocument> =
  (mongoose.models.RateLimit as Model<RateLimitDocument>) ??
  mongoose.model<RateLimitDocument>("RateLimit", rateLimitSchema)
