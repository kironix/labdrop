import "server-only"

import mongoose, { InferSchemaType, Model, Schema } from "mongoose"

const dropFileSchema = new Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    size: { type: Number, required: true },
    contentType: { type: String, required: true },
  },
  { _id: false }
)

const dropSchema = new Schema(
  {
    /** 6-digit lookup PIN */
    code: { type: String, required: true },
    type: { type: String, enum: ["text", "file"], required: true },
    text: { type: String, default: null, select: false },
    language: { type: String, default: null },
    files: { type: [dropFileSchema], default: [] },
    passwordHash: { type: String, default: null, select: false },
    maxDownloads: { type: Number, required: true, min: 1 },
    downloadCount: { type: Number, default: 0 },
    /** sha256 of the sender's destroy token, never the token itself */
    destroyTokenHash: { type: String, required: true, select: false },
    /**
     * pending: files still uploading, not claimable
     * ready: claimable until expiresAt or maxDownloads
     * burned: used up, objects wait for purge while download links finish
     */
    status: {
      type: String,
      enum: ["pending", "ready", "burned"],
      default: "pending",
    },
    expiresAt: { type: Date, required: true },
    /** When cleanup deletes the stored objects and this document */
    purgeAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
)

dropSchema.index({ code: 1 }, { unique: true })
// Also serves the cleanup query on purgeAt. Safety net: Mongo removes the document a day after purgeAt even if the
// cleanup job never ran. Stored objects then rely on the bucket lifecycle rule.
dropSchema.index(
  { purgeAt: 1 },
  { expireAfterSeconds: 24 * 60 * 60, name: "purgeAt_ttl_safety" }
)

export type DropDocument = InferSchemaType<typeof dropSchema> & {
  _id: mongoose.Types.ObjectId
  createdAt: Date
}

export const DropModel: Model<DropDocument> =
  (mongoose.models.Drop as Model<DropDocument>) ??
  mongoose.model<DropDocument>("Drop", dropSchema)
