import type { MetadataRoute } from "next"
import { Config } from "@/config"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/r/", "/sent/", "/api/"] },
    host: Config.website,
  }
}
