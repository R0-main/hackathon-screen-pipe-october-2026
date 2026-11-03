// The invitation to connect Claude, for a colleague without Claude Code or Codex (finance, sales…): a message to send
// in a private channel, with a link that signs them in and shows how to add the company's MCP server to Claude (or
// ChatGPT), nothing to install. It reads the brain; feeding it stays the install on a computer.

import { possessive } from "./install-prompt"

export function buildConnectInvite(opts: { name: string; orgName: string; url: string; days: number; from?: string }): string {
  const first = opts.name.trim().split(/\s+/)[0] || opts.name
  return `Hi ${first}, here is your access to NOS Brainer, ${possessive(opts.orgName.trim())} company brain: the decisions, procedures and customer facts the team keeps in it.

Open this link in your browser (valid ${opts.days} days, it signs you in): ${opts.url}

It then shows how to connect Claude in two minutes, nothing to install: Claude answers with what the brain knows, in the zones you can read. The same works in ChatGPT.

This link is personal: it opens the brain as you, don't forward it.${opts.from ? `\n\n${opts.from}` : ""}`
}
