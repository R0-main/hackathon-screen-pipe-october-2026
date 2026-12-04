"use client"

import Link from "next/link"
import { possessive } from "@/lib/install-prompt"
import { PageScroll } from "./AppShell"
import { useBrainLive } from "./BrainLive"
import { ConnectorSetup } from "./ConnectAi"

/**
 * /connect, where an invitation link lands (someone without Claude Code or Codex): the brain asked from Claude or
 * ChatGPT through the company's MCP server, nothing to install; feeding it from a computer comes second.
 */
export function ConnectView() {
  const { state } = useBrainLive()
  const first = state.real.name.split(" ")[0]
  return (
    <PageScroll width="max-w-[760px]">
      <h1 className="text-[22px] font-medium leading-tight">Welcome, {first}.</h1>
      <p className="mt-1 max-w-[62ch] text-[13px] text-trace">
        {possessive(state.org.name)} brain keeps the team&apos;s decisions, procedures and customer facts. Ask it from the AI you already use: it answers with
        what the brain knows, in the zones you can read.
      </p>

      <section className="panel mt-6 p-4 sm:p-5" aria-labelledby="connect-claude">
        <h2 id="connect-claude" className="panel-title">
          Connect Claude, nothing to install
        </h2>
        <ConnectorSetup userId={state.real.id} isSelf />
      </section>

      <section className="panel mt-4 p-4 sm:p-5" aria-labelledby="connect-install">
        <h2 id="connect-install" className="panel-title">
          Feed it from your computer
        </h2>
        <p className="mt-1.5 max-w-[62ch] text-[13px] leading-relaxed text-trace">
          If you work with Claude Code or Codex, the install on your computer also sends the brain what you work out with them, distilled, never
          the raw text. Ask your admin for your install message: you paste it into Claude Code or Codex, and it does the rest.
        </p>
      </section>

      <p className="mt-6 text-[13px]">
        <Link href="/dashboard" className="underline underline-offset-2 hover:text-ink">
          Open the brain →
        </Link>
      </p>
    </PageScroll>
  )
}
