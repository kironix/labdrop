import { resolveSiteUrl } from "@/lib/site-url"

const title = "LabDrop"
const slogan = "Send it to your phone, then it burns"
const titleKey = title.toLowerCase().replace(/ /g, "-")

const MINUTE = 60 * 1000

export const Config = {
  title,
  slogan,
  tagLine: slogan,
  description:
    "LabDrop moves a file, note or code snippet from a shared lab PC to your own device with a 6-digit PIN or QR code. No account, no login, and the drop is deleted after it is opened or when it expires.",
  keywords: [
    "labdrop",
    "file transfer",
    "burn after reading",
    "self-destructing note",
    "share code snippet",
    "lab computer",
    "no login file sharing",
  ],
  website: resolveSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  ),
  author: {
    name: "Toufiq Hasan Kiron",
    website: "https://kiron.dev",
    github: "https://github.com/kiron0",
  },
  keys: {
    senderTickets: `${titleKey}-sender-tickets`,
  },
  limits: {
    maxDropBytes: 25 * 1024 * 1024,
    maxFiles: 10,
    maxTextLength: 100_000,
    minPasswordLength: 4,
    maxPasswordLength: 128,
  },
  expiryOptions: [
    { value: "10m", label: "10 minutes", ms: 10 * MINUTE },
    { value: "1h", label: "1 hour", ms: 60 * MINUTE },
    { value: "24h", label: "24 hours", ms: 24 * 60 * MINUTE },
  ],
  downloadOptions: [1, 5, 10] as const,
  rateLimit: {
    failedAttempts: { limit: 10, windowMs: 10 * MINUTE },
    creates: { limit: 30, windowMs: 60 * MINUTE },
  },
  downloadUrlTtlSeconds: 5 * 60,
  uploadUrlTtlSeconds: 15 * 60,
} as const

export type ExpiryValue = (typeof Config.expiryOptions)[number]["value"]
