const LOCAL_SITE_URL = "http://localhost:3000"

export function resolveSiteUrl(siteUrl?: string, vercelUrl?: string) {
  const explicit = siteUrl?.trim()

  if (explicit) {
    return explicit.replace(/\/+$/, "")
  }

  const vercel = vercelUrl?.trim()

  if (vercel) {
    return `https://${vercel.replace(/\/+$/, "")}`
  }

  return LOCAL_SITE_URL
}
