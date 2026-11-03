"use client"

import { useState } from "react"
import { copyText } from "./PromptActions"
import { api, errorMessage } from "./format"
import { CheckIcon, ErrorText } from "./ui"

type Invite = { url: string; days: number; message: string }

/**
 * The invitation to connect Claude, for a member without Claude Code or Codex: a message with a link that signs them in
 * on /connect, where adding the company's MCP server to Claude or ChatGPT takes two minutes. Created and copied on click.
 */
export function ConnectInviteButton({
  userId,
  name,
  className = "btn btn-primary",
  label = "Copy the invitation",
}: {
  userId: string
  name: string
  className?: string
  label?: string
}) {
  const [invite, setInvite] = useState<Invite | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const first = name.split(" ")[0]

  async function copy() {
    setBusy(true)
    setErr(null)
    try {
      const i = invite ?? (await api<Invite>(`/api/admin/users/${encodeURIComponent(userId)}/invite`, { method: "POST" }))
      setInvite(i)
      await copyText(i.message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch (e) {
      setErr(invite ? "Automatic copy is not possible here: select the message below and copy it with Ctrl+C (⌘C on a Mac)." : errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={className} onClick={copy} disabled={busy}>
          {copied ? (
            <>
              <CheckIcon size={14} /> Copied
            </>
          ) : busy ? (
            "Preparing the invitation…"
          ) : (
            label
          )}
        </button>
        {copied && invite && (
          <span className="text-[13px] text-trace" aria-live="polite">
            Send it to {first} (Slack, email): the link is valid {invite.days} days.
          </span>
        )}
      </div>
      {err && <ErrorText className="mt-2 text-[12px]">{err}</ErrorText>}
      {err && invite && (
        <textarea readOnly value={invite.message} aria-label={`${first}'s invitation`} className="input scroll-thin mono mt-2 h-40 w-full resize-y text-[12px] leading-relaxed" />
      )}
    </div>
  )
}
