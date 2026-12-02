import { getMaxFileBytes } from "@/lib/storage"
import { Home } from "@/components/shared/home"

export default function Page() {
  return <Home maxFileBytes={getMaxFileBytes()} />
}
