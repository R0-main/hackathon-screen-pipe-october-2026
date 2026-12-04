import { INVITE_LINK_DAYS, createInviteCode } from "@/lib/auth"
import { buildConnectInvite } from "@/lib/invite-message"
import { error, json, publicBaseUrl, withViewer } from "@/lib/http"
import { getStore } from "@/lib/store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type Ctx = { params: Promise<{ id: string }> }

/**
 * Admins: the invitation to connect Claude for a member, nothing to install: a link valid INVITE_LINK_DAYS that signs
 * them in on /connect, and the message to send them. Their token stays as it is.
 */
export const POST = withViewer<Ctx>(
  async (req, viewer, { params }) => {
    const { id } = await params
    const store = getStore()
    const [person, org] = await Promise.all([store.getProfile(id), store.getOrg()])
    if (!person) return error(404, "Member not found.")
    const url = `${publicBaseUrl(req)}/api/session/invite?code=${encodeURIComponent(await createInviteCode(person.id))}`
    return json({ url, days: INVITE_LINK_DAYS, message: buildConnectInvite({ name: person.name, orgName: org.name, url, days: INVITE_LINK_DAYS, from: viewer.real.name }) })
  },
  { admin: true },
)
