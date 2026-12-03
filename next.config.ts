import type { NextConfig } from "next"

const apiUrl = (process.env.API_URL ?? "http://localhost:8000").replace(
  /\/+$/,
  ""
)

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/v1/:path*`,
      },
    ]
  },
}

export default nextConfig
