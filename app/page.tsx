import { Config } from "@/config"
import type { TLimits } from "@/types"

import { serverApi } from "@/lib/server-api"
import { Home } from "@/components/shared/home"

async function getUploadLimits() {
  try {
    return await serverApi<TLimits>("/limits", {
      cache: "no-store",
    })
  } catch {
    return { ...Config.limits, maxFileBytes: Config.limits.maxDropBytes }
  }
}

export default async function Page() {
  return <Home limits={await getUploadLimits()} />
}
