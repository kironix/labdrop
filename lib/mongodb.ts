import "server-only"

import mongoose from "mongoose"

import { env } from "@/lib/env"

type MongooseCache = {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

const globalForMongoose = globalThis as unknown as {
  __labdropMongoose?: MongooseCache
}

const cache: MongooseCache = globalForMongoose.__labdropMongoose ?? {
  conn: null,
  promise: null,
}

globalForMongoose.__labdropMongoose = cache

/** Reuses one connection across hot reloads and serverless invocations */
export async function connectToDatabase() {
  if (cache.conn) return cache.conn

  if (!cache.promise) {
    cache.promise = mongoose.connect(env.mongodbUri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    })
  }

  try {
    cache.conn = await cache.promise
  } catch (error) {
    cache.promise = null
    throw error
  }

  return cache.conn
}
