import { NextResponse } from "next/server"
import { verifyInviteCode } from "@/lib/auth"
import { openSession } from "@/lib/session"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * An invitation link to connect Claude: opens the person's session, then /connect, which shows how. Expired or revoked
 * (token regenerated): the sign-in page.
 */
export async function GET(req: Request) {
  const userId = await verifyInviteCode(new URL(req.url).searchParams.get("code"))
  if (!userId) return NextResponse.redirect(new URL("/login?invite=expired", req.url), 303)
  const res = NextResponse.redirect(new URL("/connect", req.url), 303)
  await openSession(userId, res)
  return res
}
