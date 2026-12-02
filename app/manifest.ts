import type { MetadataRoute } from "next"
import { Config } from "@/config"

import { BRAND_CRIMSON } from "@/lib/brand/mark"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: Config.title,
    short_name: Config.title,
    description: Config.description,
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: BRAND_CRIMSON,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
