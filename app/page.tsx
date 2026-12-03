import { Config } from "@/config"
import type { TLimits } from "@/types"

import { serverApi } from "@/lib/server-api"
import { Home } from "@/components/shared/home"

async function getMaxFileBytes() {
  try {
    const limits = await serverApi<TLimits>("/limits", {
      next: { revalidate: 300 },
    })
    return limits.maxFileBytes
  } catch {
    return Config.limits.maxDropBytes
  }
}

export default async function Page() {
  return <Home maxFileBytes={await getMaxFileBytes()} />
}
