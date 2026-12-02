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
  get appSecret() {
    return required("APP_SECRET", "labdrop-dev-secret-do-not-use-in-prod")
  },
  get cronSecret() {
    return optional("CRON_SECRET")
  },
  get trustProxy() {
    return optional("TRUST_PROXY") === "true" || Boolean(process.env.VERCEL)
  },
  cloudinary: {
    get cloudName() {
      return optional("CLOUDINARY_CLOUD_NAME")
    },
    get apiKey() {
      return optional("CLOUDINARY_API_KEY")
    },
    get apiSecret() {
      return optional("CLOUDINARY_API_SECRET")
    },
    get folder() {
      return optional("CLOUDINARY_FOLDER") ?? "labdrop"
    },
    get maxFileBytes() {
      const mb = Number(optional("CLOUDINARY_MAX_FILE_MB") ?? 10)
      return (Number.isFinite(mb) && mb > 0 ? mb : 10) * 1024 * 1024
    },
  },
}
