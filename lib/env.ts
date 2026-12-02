import "server-only"

const isProd = process.env.NODE_ENV === "production"

function required(name: string, devFallback?: string) {
  const value = process.env[name]?.trim()

  if (value) return value
  if (!isProd && devFallback !== undefined) return devFallback

  throw new Error(`Missing environment variable ${name}`)
}

function optional(name: string) {
  return process.env[name]?.trim() || undefined
}

export const env = {
  isProd,
  get mongodbUri() {
    return required("MONGODB_URI", "mongodb://127.0.0.1:27017/labdrop")
  },
  /** Signs local-disk storage URLs. Any long random string. */
  get appSecret() {
    return required("APP_SECRET", "labdrop-dev-secret-do-not-use-in-prod")
  },
  get cronSecret() {
    return optional("CRON_SECRET")
  },
  get trustProxy() {
    return optional("TRUST_PROXY") === "true" || Boolean(process.env.VERCEL)
  },
  s3: {
    get bucket() {
      return optional("S3_BUCKET")
    },
    get endpoint() {
      return optional("S3_ENDPOINT")
    },
    get region() {
      return optional("S3_REGION") ?? "auto"
    },
    get accessKeyId() {
      return optional("S3_ACCESS_KEY_ID")
    },
    get secretAccessKey() {
      return optional("S3_SECRET_ACCESS_KEY")
    },
  },
}
