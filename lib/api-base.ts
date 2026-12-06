const LOCAL_API_URL = "http://localhost:8000"

export function resolveApiBase() {
  const explicit = process.env.API_URL?.trim().replace(/\/+$/, "")
  if (explicit) return explicit

  if (process.env.VERCEL || process.env.REQUIRE_API_URL === "true") {
    throw new Error("Missing environment variable API_URL")
  }

  return LOCAL_API_URL
}
