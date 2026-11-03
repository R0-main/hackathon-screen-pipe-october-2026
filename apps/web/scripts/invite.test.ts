// The invitation to connect Claude on file storage with the Encore demo: a link that signs a member in (7 days, its own
// purpose, revoked by a new token), the message an admin sends, the admin route, and an expired link sent to sign-in.

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brain-invite-"))
process.env.BRAIN_DATA_DIR = dir
delete process.env.DATABASE_URL

const { getRootStore, runInOrg } = await import("../lib/store")
const { seedDemoBrain } = await import("../lib/demo-seed")
const { INVITE_LINK_DAYS, createInviteCode, hashToken, newToken, verifyInviteCode, verifyLoginCode } = await import("../lib/auth")
const { buildConnectInvite } = await import("../lib/invite-message")
const inviteRoute = await import("../app/api/admin/users/[id]/invite/route")
const sessionInvite = await import("../app/api/session/invite/route")

const root = getRootStore()
let org = ""
let tokens: Record<string, { token: string; id: string }> = {}
const inOrg = <T>(fn: () => Promise<T>) => runInOrg(org, fn)

before(async () => {
  tokens = (await seedDemoBrain(root)).tokens
  org = (await root.getOrg()).id
})

after(() => fs.rmSync(dir, { recursive: true, force: true }))

test("invitation code: signs one member in for 7 days, is not a sign-in link, and a new token revokes it", async () => {
  const sarah = tokens.sarah.id
  const code = await inOrg(() => createInviteCode(sarah))
  assert.equal(await inOrg(() => verifyInviteCode(code)), sarah)
  assert.equal(await inOrg(() => verifyLoginCode(code)), null, "its own purpose: not a 2-minute sign-in link")
  assert.equal(await inOrg(() => verifyInviteCode(code.replace(/.$/, (c) => (c === "a" ? "b" : "a")))), null, "tampered")

  const real = Date.now
  try {
    Date.now = () => real() - (INVITE_LINK_DAYS * 86400_000 + 60_000)
    const old = await inOrg(() => createInviteCode(sarah))
    Date.now = real
    assert.equal(await inOrg(() => verifyInviteCode(old)), null, `expired after ${INVITE_LINK_DAYS} days`)
  } finally {
    Date.now = real
  }

  await inOrg(() => root.updateProfile(sarah, { token_hash: hashToken(newToken()) }))
  assert.equal(await inOrg(() => verifyInviteCode(code)), null, "revoked with the token")
})

test("invitation message: first name, company, the link and its validity, never the token", () => {
  const m = buildConnectInvite({ name: "Léo Martin", orgName: "Encore", url: "https://brain.example/api/session/invite?code=abc", days: 7, from: "Claire Martin" })
  assert.match(m, /^Hi Léo, here is your access to NOS Brainer, Encore's company brain/)
  assert.match(m, /Open this link in your browser \(valid 7 days, it signs you in\): https:\/\/brain\.example\/api\/session\/invite\?code=abc/)
  assert.match(m, /connect Claude in two minutes, nothing to install/)
  assert.match(m, /don't forward it/)
  assert.match(m, /Claire Martin$/)
  assert.ok(!/cb_/.test(m))
})

async function postInvite(as: string, id: string) {
  const req = new Request(`http://invite.test/api/admin/users/${id}/invite`, { method: "POST", headers: { authorization: `Bearer ${tokens[as].token}` } })
  const res = await inviteRoute.POST(req, { params: Promise.resolve({ id }) })
  return { status: res.status, data: (await res.json()) as any }
}

test("invitation route: an admin gets the link and the message for a member; a member cannot", async () => {
  const leo = tokens.leo.id
  const r = await postInvite("claire", leo)
  assert.equal(r.status, 200)
  assert.equal(r.data.days, INVITE_LINK_DAYS)
  assert.match(r.data.url, /\/api\/session\/invite\?code=/, "on the brain's public address")
  const code = new URL(r.data.url).searchParams.get("code")
  assert.equal(await inOrg(() => verifyInviteCode(code)), leo)
  assert.ok(r.data.message.includes(r.data.url))
  assert.equal((await postInvite("hugo", leo)).status, 403, "admins only")
  assert.equal((await postInvite("claire", "00000000-0000-0000-0000-000000000000")).status, 404)
})

test("an expired or revoked invitation link leads to sign-in, which says so", async () => {
  const res = await sessionInvite.GET(new Request("http://invite.test/api/session/invite?code=nope"))
  assert.equal(res.status, 303)
  assert.equal(res.headers.get("location"), "http://invite.test/login?invite=expired")
})
