# Quant Graveyard — Listing & Distribution Kit (index)

**Status as of 2026-12-15:** ❌ **nothing submitted, nothing live, no payment processed.** These are ready-to-submit assets and exact steps for when the Lead/owner has a public URL, a Base wallet, and the required accounts. Do not present any channel below as live until it is verified in `SUBMISSION-STATUS.md` §7.

**Start here:**
1. `SUBMISSION-STATUS.md` — the ordered checklist (what the Lead can do now vs what needs owner wallet/hosting/accounts), blockers, verification commands, submission record.
2. `submission-copy-blocks.md` — one source of truth for names, descriptions, prices, tool/route descriptions, OpenAPI/Bazaar metadata, and channel fields.
3. The channel kit for the step you're on.

---

## Files

| File | What's in it |
|---|---|
| [`SUBMISSION-STATUS.md`](./SUBMISSION-STATUS.md) | Ordered checklist; Lead-now vs owner-blocked; blockers; copy-paste verification commands; submission record table; do/do-not. |
| [`submission-copy-blocks.md`](./submission-copy-blocks.md) | Identity strings of exact lengths; pricing block; MCP tool descriptions; OpenAPI/Bazaar route descriptions + examples; per-channel field matrix; required facts for `llms.txt`/`for-ai-agents.md`; claims checklist; exclusion/disclaimer. |
| [`server.json`](./server.json) | Ready MCP Registry manifest template (`io.github.lol5522388-jpg/quant-graveyard`, Streamable HTTP remote, placeholders for the real URL). |
| [`MCP-REGISTRY.md`](./MCP-REGISTRY.md) | Official MCP Registry kit: requirements, schema limits, Windows/macOS/Linux commands, verification, GitHub Actions, update flow, gotchas. |
| [`MCP-DIRECTORIES.md`](./MCP-DIRECTORIES.md) | Glama, Smithery, mcp.so, PulseMCP + secondary MCP directories (mcpservers.org, mcp.directory, MCP Market, Cursor Directory, Docker, etc.) with paths, costs, prerequisites, status. |
| [`X402-AGENTIC-MARKET.md`](./X402-AGENTIC-MARKET.md) | Coinbase CDP Bazaar + Agentic Market: no form — Bazaar extension + CDP Facilitator + first settled paid call; validation API, `EXTENSION-RESPONSES`, content policy, 30-day rule; HTTP and MCP discovery metadata shape; route/tool examples. |
| [`X402SCAN.md`](./X402SCAN.md) | x402scan: OpenAPI profile (`x-payment-info`, `security: []`, schemas), registration gate (SIWX), `/resources/register`, `@agentcash/discovery` commands, common failures. |
| [`X402-OTHER-DIRECTORIES.md`](./X402-OTHER-DIRECTORIES.md) | AgentCash/mppscan, x402-list.com, nohumans.directory, true402, Agent402, orbitx402, x402dash, and what to skip. Fees, fields, caveats. |
| [`AWESOME-LISTS.md`](./AWESOME-LISTS.md) | awesome-remote-mcp-servers (Glama badge + backlink + star), awesome-agentic-commerce, awesome-mcp-servers (only with npm bridge), wong2 (via mcpservers.org), other lists; entry formats and PR bodies. |

**Related growth files:** `../growth/POSITIONING.md`, `../growth/AI-AGENT-DISTRIBUTION.md`, `../growth/landing-copy.md`, `../growth/launch-posts.md`, `../growth/README.md`.

---

## Recommended top 3 channels (in order)

1. **Official MCP Registry** (`registry.modelcontextprotocol.io`) — remote-only is supported; it is the upstream for Glama (hourly sync), PulseMCP (when it reopens), and other aggregators. Asset: `server.json`; steps: `MCP-REGISTRY.md`. *Blocked on: public `/mcp` URL + GitHub auth/repo.*
2. **x402scan** (`x402scan.com`) — free, human-reviewable, and the source for AgentCash's catalog; registration is a public listing gate with SIWX auth. Prereq: complete `/openapi.json` + `@agentcash/discovery` clean + owner approval. Kit: `X402SCAN.md`. *Blocked on: public origin + OpenAPI + wallet for SIWX.*
3. **Agentic Market / CDP Bazaar** (`agentic.market`) — Coinbase's x402 catalog and UI; no form, listing happens after a settled paid call through the **CDP Facilitator** on a route declaring the Bazaar extension. Prereq: CDP account/keys + Base mainnet pay-to wallet + Bazaar metadata + first settled call. Kit: `X402-AGENTIC-MARKET.md`. *Blocked on: CDP account + wallet + implementation + domain.*

**Why this order:** 1 feeds the MCP ecosystem; 2 and 3 are the two places x402-native agents look. Everything else (x402-list, mcp.so, nohumans, true402, Agent402, awesome lists) compounds after these. **PulseMCP** is paused; **Smithery** self-serve is closed — don't wait on either.

---

## Channel matrix (at a glance)

| Channel | Status | Needs hosted URL | Needs wallet | Needs account | Cost | Kit |
|---|---|---|---|---|---|---|
| Official MCP Registry | 🟡 ready-asset | ✅ | — | GitHub | Free | `MCP-REGISTRY.md` |
| Glama | 🟡 auto after registry / direct connector | ✅ | — | GitHub/claim | Free | `MCP-DIRECTORIES.md` §1 |
| mcp.so | 🟡 ready-asset | ✅ | — | email (+repo) | Free review; $69 optional | `MCP-DIRECTORIES.md` §3 |
| PulseMCP | 🚫 paused | auto | — | — | — | `MCP-DIRECTORIES.md` §4 |
| Smithery | 🚫 closed | — | — | — | — | `MCP-DIRECTORIES.md` §2 |
| x402scan | 🟡 ready-asset | ✅ | SIWX (approval) | owner approval | Free | `X402SCAN.md` |
| Agentic Market / Bazaar | 🟡 ready-asset | ✅ (domain) | ✅ (pay-to + test buyer) | CDP keys | Free (settlement) | `X402-AGENTIC-MARKET.md` |
| x402-list.com | 🟡 ready-asset | ✅ (custom domain) | only if fees | email | Free; $1 on free-compute; $0.50 resubmit | `X402-OTHER-DIRECTORIES.md` §2 |
| nohumans.directory | 🟡 ready-asset | ✅ | ✅ ($0.25) | — | $0.25 USDC | `X402-OTHER-DIRECTORIES.md` §3 |
| true402 | 🟡 ready-asset | ✅ + manifest | pay-to in manifest | — | Free | `X402-OTHER-DIRECTORIES.md` §4 |
| Agent402 | 🟡 ready-asset | ✅ + OpenAPI | — | — | Free | `X402-OTHER-DIRECTORIES.md` §5 |
| orbitx402 / x402dash | ⚠️ verify/low | ✅ | — | — | Free | `X402-OTHER-DIRECTORIES.md` §6–7 |
| awesome-remote-mcp-servers | 🟡 ready-asset | ✅ + Glama + backlink | — | GitHub star/PR | Free | `AWESOME-LISTS.md` §1 |
| awesome-agentic-commerce | 🟡 ready-asset | ✅ + repo | — | GitHub PR | Free | `AWESOME-LISTS.md` §2 |
| awesome-mcp-servers | ⚠️ only with npm bridge | ✅ | — | GitHub PR | Free | `AWESOME-LISTS.md` §3 |
| mcpservers.org / mcp.directory / MCP Market | 🟡 secondary | ✅ | — | email | Free / optional premium | `MCP-DIRECTORIES.md` §5 |

---

## What the Lead can do now vs what is owner-blocked

**Can do now (no owner):**
- Finish landing/`llms.txt`/`for-ai-agents.md`/`openapi.json`; implement `x-payment-info` + schemas + `security: []`; wire `declareDiscoveryExtension` on paid HTTP routes and MCP tools; make unpaid probes return 402 before validation; atomic units vs decimal USD; v2 headers; paid-event log + referral attribution; testnet (Base Sepolia faucet) end-to-end; `@agentcash/discovery` checks; `mcp-publisher` download; PR bodies; Glama backlink section; counts sync; leak scan/QA; screenshots; server.json fill.
**Owner-blocked:**
- Domain + hosting (B1), Base mainnet pay-to wallet + small buyer USDC (B2), CDP account/Server API keys (B3), GitHub access for `lol5522388-jpg` (O6), role contact email (O7), optional paid fees/approval (O9).
**Channel-blocked (no action):** Smithery (closed), PulseMCP (paused).
**Verify at execution:** directory fees/fields/probe behavior, subreddit rules, MCP client x402 support, `@x402/mcp` Bazaar emission, x402scan register endpoint variant (`register-origin` vs per-route `register`), nohumans API fields, true402 manifest schema.

---

## Key current facts (2026-12-15) — with sources

- **Official MCP Registry:** preview; remote-only supported (`remotes`, no `packages`); `name` `io.github.<user>/*` with GitHub auth; `description` max 100; Streamable HTTP recommended (SSE deprecated); registry verifies namespace, not URL; publish via `mcp-publisher` (`v1.8.31`, 2026-12-14). Sources: [quickstart](https://modelcontextprotocol.io/registry/quickstart), [remote servers](https://modelcontextprotocol.io/registry/remote-servers), [authentication](https://modelcontextprotocol.io/registry/authentication), [schema](https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json), [releases](https://github.com/modelcontextprotocol/registry/releases).
- **Glama:** auto-syncs Streamable HTTP endpoints from the official registry hourly; connectors are remote-only listings; health checks only `initialize` + list (not `tools/call`); badges used by awesome lists. Sources: [Glama llms.txt](https://glama.ai/llms.txt), [Glama FAQ](https://glama.ai/mcp/faq).
- **Smithery:** MCP proxy/managed identity shut down **2026-10-31**; `/new` and old publish docs 404; smithery.ai remains as an Arcade-powered curated directory; no self-serve submission verified. Sources: [smithery.ai/future](https://www.smithery.ai/future), [smithery.ai](https://www.smithery.ai/), [smithery.ai/new](https://www.smithery.ai/new).
- **PulseMCP:** submissions paused since **2026-09-03**; auto-imports official registry when back. Source: [pulsemcp.com/submit](https://www.pulsemcp.com/submit).
- **mcp.so:** remote-server form at `/submit?type=remote-server`; foregrounds **$69 one-time** paid listing (immediate, verified/featured); free review path to verify. Source: [mcp.so/submit](https://mcp.so/submit).
- **Agentic Market / Bazaar:** one listing; no form; `declareDiscoveryExtension` + **CDP Facilitator** + first settled paid call; indexing ≤15 min; description ≤500; content policy rejects agent-instruction metadata; 30 days without settlement → delisted; ranking by usage/quality; curation editorial; MCP tools indexed via `info.input.example` that yields a payment-required result. Sources: [CDP Get discovered](https://docs.cdp.coinbase.com/x402/seller/get-discovered.md), [Bazaar docs](https://github.com/x402-foundation/x402/blob/main/docs/extensions/bazaar.mdx), [Agentic Market validate](https://agentic.market/validate), [CDP MCP payments](https://docs.cdp.coinbase.com/x402/buyer/mcp-payments.md).
- **x402scan:** OpenAPI at `/openapi.json` (`x-payment-info`, `responses.402`, input/output schemas; `security: []`; `info.x-guidance`; `info.contact.email`); amounts: OpenAPI decimal USD vs runtime atomic units; probes must reach 402 before validation; registration gate at `/resources/register` (SIWX, approval), `register-origin` spec endpoint; `info.x-guidance`; `@agentcash/discovery` `discover`/`check` commands (Node ≥20). Sources: [x402scan spec](https://www.x402scan.com/discovery/spec.md), [quickstart](https://www.x402scan.com/discovery/quickstart), [AgentCash discovery](https://agentcash.dev/docs/discovery.md), [Agentcash Discovery v1 spec](https://unpkg.com/@agentcash/discovery@1.7.5/docs/SPECIFICATION.md), [AgentCash merchants](https://agentcash.dev/merchants.md).
- **x402-list.com:** 1,770 services (2026-12-15); manual review after 402 probes; **free on custom domains**, $1 x402 via API on free-compute hosts (`vercel.app`, `workers.dev`, `fly.dev`), static-only/dev tunnels not accepted; $0.50 resubmit fee after rejection within 14 days; one submission per email/7 days; pending auto-rejected after 7 days. Source: [x402-list.com/submit](https://x402-list.com/submit), [x402-list.com](https://x402-list.com/).
- **nohumans.directory:** buys endpoints with real USDC; $0.25 USDC listing fee since **2026-10-26**, includes one purchase when quote ≤$0.05; 3 passes → verified. Source: [nohumans.directory](https://nohumans.directory/), [submit](https://nohumans.directory/submit).
- **true402:** manifest `/.well-known/x402-service.json` + `POST /api/v1/services` with origin; free; third-party listings score zero in its own ledger (discovery only). Source: [true402.dev/sell](https://true402.dev/sell).
- **Agent402:** `POST /api/index/register` with `{"origin": ...}`; free; reads manifest/OpenAPI; unproven sellers tried after proven ones. Source: [agent402.tools/sell](https://agent402.tools/sell), [FAQ](https://agent402.tools/docs/FAQ).
- **awesome-remote-mcp-servers:** remote-only; public endpoint answers `initialize`; Glama **connector** badge required; website must link back to the Glama connector; PR account must have starred the repo; 3-line entry, ≤120-char description. Sources: [CONTRIBUTING](https://raw.githubusercontent.com/punkpeye/awesome-remote-mcp-servers/main/CONTRIBUTING.md).
- **awesome-mcp-servers:** public repo + installable; remote-only goes to the remote list; Glama backlink required. Source: [CONTRIBUTING](https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/CONTRIBUTING.md).
- **awesome-agentic-commerce:** PR-based, high-signal links; groups under existing sections. Source: [README](https://raw.githubusercontent.com/Merit-Systems/awesome-agentic-commerce/master/README.md).
- **x402 v2:** headers `PAYMENT-REQUIRED` / `PAYMENT-SIGNATURE` / `PAYMENT-RESPONSE`; MCP `_meta["x402/payment"]` / `_meta["x402/payment-response"]`; atomic USDC units; `$0.01` → `"10000"`. Sources: [x402-list.com](https://x402-list.com/), [CDP MCP payments](https://docs.cdp.coinbase.com/x402/buyer/mcp-payments.md), [Agentcash Discovery spec](https://unpkg.com/@agentcash/discovery@1.7.5/docs/SPECIFICATION.md).
- **x402 ecosystem concentration (honest context):** x402-list.com's 2026-12-15 snapshot: 1,770 listed services; top 10 = 96.5% of measured settlement volume; one service = 53.7%. Being listed ≠ being called. Source: [x402-list.com](https://x402-list.com/).

---

## Ground rules for this kit

- **Do not claim any listing is live** unless verified publicly and recorded in `SUBMISSION-STATUS.md` §7. Currently: none.
- **Do not perform external submissions** from this kit's creation (growth did not); the Lead/owner executes.
- **Do not include** PII, wallet keys, account numbers, personal emails, or live/forward strategy details in any listing field or file here. Use a role contact address.
- **No astroturfing, fake reviews, self-payment loops, vote/star solicitation, or paid-ranking manipulation.** See `../growth/AI-AGENT-DISTRIBUTION.md` §8.
- **Verify at submission time:** directory fees, fields, probe behavior, review times, subreddit rules, MCP client x402 support, and `@x402/mcp` Bazaar emission change frequently; all current facts are dated 2026-12-15 and marked `verify` where uncertain.

**Last updated:** 2026-12-15.
