import { ConnectView } from "@/components/ConnectView"
import { requirePageViewer } from "@/lib/session"

export const dynamic = "force-dynamic"

/** Where an invitation to connect Claude lands: how to ask the brain from Claude, nothing to install. */
export default async function ConnectPage() {
  await requirePageViewer()
  return <ConnectView />
}
