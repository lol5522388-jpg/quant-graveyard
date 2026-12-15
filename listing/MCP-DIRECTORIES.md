# Listing kit — MCP directories (Glama, Smithery, mcp.so, PulseMCP, secondary)

**Scope:** MCP directories other than the official registry (see `MCP-REGISTRY.md`), plus a shortlist of secondary directories.
**Status:** ❌ no submissions performed; none of these listings are live as of 2026-12-15.
**General prerequisite for all:** a live public HTTPS MCP endpoint (`…/mcp`, Streamable HTTP, `initialize` + `tools/list` work), a final public landing URL, a public repo (most need one), and a contact email (use a role address, not personal PII).
**Last researched:** 2026-12-15.

---

## 0. Quick matrix

| Directory | Submission path | Cost | Prereqs | Our status | Priority |
|---|---|---|---|---|---|
| **Glama** | Auto-sync from official registry (hourly); or submit hosted connector at [glama.ai/mcp/connectors](https://glama.ai/mcp/connectors) | Free | Public registry listing + live `/mcp` (or endpoint URL + name/description) | ready-asset; needs URL + registry | **#1 (automatic after registry)** |
| **Smithery** | No self-serve path currently verified | — | — | **blocked** (service shut down 2026-10-31; directory now Arcade-powered) | skip / monitor |
| **mcp.so** | [mcp.so/submit?type=remote-server](https://mcp.so/submit?type=remote-server) | Free review; optional **$69** paid immediate listing | Live remote URL, name, website URL, email, description, repo | ready-asset; needs URL + email | **#2** |
| **PulseMCP** | [pulsemcp.com/submit](https://www.pulsemcp.com/submit) — **paused** | — | Auto-imports official registry when back | **blocked**; no action | monitor |
| mcpservers.org (wong2 list) | [mcpservers.org/submit](https://mcpservers.org/submit) | Free (≤2 wks); $39 premium optional | Repo/website URL, name, category, short desc, email, official-registry name, remote checkbox | ready-asset; needs URL + email | #3 |
| mcp.directory | [mcp.directory/submit](https://mcp.directory/submit) | Free | Repo URL (only required), desc ≤100 chars, email | needs repo | #4 |
| MCP Market | [mcpmarket.com/submit](https://mcpmarket.com/submit) | Free queue (~4–6 wks); $29 fast-track | Repo URL + email | needs repo | #4 |
| Cursor Directory | [cursor.directory/plugins/new](https://cursor.directory/plugins/new) | Free | Sign-in, plugin repo with `.mcp.json`/manifest | needs plugin repo + sign-in | later / optional |
| Cursor official Marketplace | [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish) | Free | Public repo, plugin.json + mcp.json, publisher application, free MIT/BSD/Apache | not ready (plugin not built) | skip for v1 |
| Cline MCP Marketplace | [cline/mcp-marketplace](https://github.com/cline/mcp-marketplace) issue | Free | Repo URL, 400×400 PNG logo, installable from README | repo not ready; repo appears stale | skip / later |
| Docker MCP Catalog | [docker/mcp-registry](https://github.com/docker/mcp-registry) PR | Free | Dockerfile in repo, `server.yaml`, MIT/Apache (GPL not OK), review | not ready | later |

**Note:** Most directories that say "GitHub repo URL" are fine with a public repo even for a remote server, but our product is a **hosted remote** service; the best-fit lists are Glama connectors, mcp.so "Remote Server", mcpservers.org with "remote connections", and the remote-focused awesome lists (see `AWESOME-LISTS.md`).

---

## 1. Glama

**What it is:** A large MCP directory (144,920 MCP servers / 70,230 remote connectors indexed as of 2026-12-15) that scans, scores, and health-checks servers. It is a superset of the official MCP Registry. It also publishes badges used by the awesome lists.

**Why it matters to us:**
- It **auto-syncs Streamable HTTP endpoints from the official MCP Registry hourly** — no separate Glama submission or manual review is required if we publish to the registry.
- It has a **connector** directory specifically for hosted remote MCP servers. `awesome-remote-mcp-servers` requires a Glama **connector badge** (and a website backlink) before merging a PR.
- Its health checks and tool-definition quality score are visible trust signals.

**Submission path (two options):**
1. **Preferred:** publish to the official MCP Registry (`MCP-REGISTRY.md`), wait for the hourly sync, then claim the connector. No manual Glama review.
2. **Direct:** [glama.ai/mcp/connectors](https://glama.ai/mcp/connectors) → **Add Server** → **Hosted endpoint** tab → name, short description, HTTPS Streamable HTTP URL → submit for review. "A hosted server needs no repository — submit its endpoint as a connector instead, whether its source is public or private."

**Prerequisites:**
- Live HTTPS endpoint speaking `streamable-http`; test it first in [Glama MCP Inspector](https://glama.ai/mcp/inspector) (no login; state in URL) — endpoint, `initialize`, `tools/list`.
- A public landing/website page that links back to the Glama connector listing (required for `awesome-remote-mcp-servers`, not for Glama itself).
- Claim: via the GitHub account that owns the repo or via a `glama.json` naming maintainers; for connectors, via endpoint/domain/GitHub verification.

**What to write:**
- Name: `Quant Graveyard`
- Short description (≤~120 chars): "Prior-art knowledge for quant research: failure cards, guides, and plan audits — callable by AI agents."
- Endpoint: `https://YOUR-DOMAIN.example/mcp`
- Category/tags (if asked): research, knowledge, finance, trading, MCP, x402, API, developer tools.
- README: include a "Quant Graveyard MCP" section with tool list, free/paid pricing, free preview, citation instruction, exclusions/disclaimer, and the Glama listing link/badge once claimed.
- Tool descriptions: our agent-facing descriptions (`AI-AGENT-DISTRIBUTION.md` §2) — Glama scores tool-definition quality (names, descriptions, parameter descriptions). Trailing/trigger language is useful for agents; keep parameters described.

**After listing:**
- Claim the connector; set **Admin → Test Profile** only if auth is required (we use x402, not API-key/OAuth auth for the handshake; free tools are anonymous — no test profile should be needed unless Glama reports unhealthy; verify).
- Check **Admin → Score** for any missing ranking factors (release, tool description quality, maintenance, license, README, glama.json, usage).
- Badge (for awesome lists and README): `https://glama.ai/mcp/connectors/<namespace>/<name>/badges/score.svg` — the exact `NAMESPACE/NAME` comes from the connector URL; do not guess it. For remote-only entries, the badge is required by `awesome-remote-mcp-servers`.

**Gotchas:**
- Glama health-checks hourly; an unhealthy endpoint drops in ranking. Keep `/mcp` up.
- If you submit a **server** (from source) instead of a **connector**, the repo must be public and runnable; we should list as a **connector** (remote).
- Paid MCP tools: Glama health checks only call `initialize` and list tools/prompts/resources, **not** `tools/call` (per Glama FAQ) — so paid tools don't need a test account and won't be charged by health checks. Verify if Glama changes this.
- Don't submit the same endpoint multiple times; claim rather than duplicate.

**Status:** ready-asset; **blocked on public registry listing + live `/mcp` + landing page**. No Glama submission made. **Verify** sync time and whether a Gmail/GitHub claim is required for connector ownership.

Sources: [Glama llms.txt](https://glama.ai/llms.txt), [Glama MCP FAQ](https://glama.ai/mcp/faq), [Glama connectors](https://glama.ai/mcp/connectors), [Glama API](https://glama.ai/mcp/reference).

---

## 2. Smithery

**Current status (2026-12-15): BLOCKED — self-serve submission is gone.**

What happened:
- **On October 31, 2026, Smithery shut down its MCP Proxy and managed identity services.** Server URLs on `run.tools` / `server.smithery.ai`, Smithery API/Connect/Toolbox, accounts/API keys, and the Smithery CLI/SDKs stopped working. Paid plans were refunded.
- **`smithery.ai` remains as a public (non-proxied) MCP directory, now powered by Arcade.dev**, featuring "a curated set of verified servers" whose pages show direct MCP URLs.
- The old publish docs ([smithery.ai/docs/build/publish](https://smithery.ai/docs/build/publish)) return **404**; [smithery.ai/new](https://www.smithery.ai/new) returns **404**. No self-serve "submit your server" flow is currently verified.

**What to do:** do **not** spend time on Smithery now. The `listing/DIRECTORIES` kit previously would have said `smithery mcp publish`, but that CLI/API is deprecated and accounts are gone. Monitor [smithery.ai/future](https://www.smithery.ai/future) or the Arcade docs for a reintroduced submission path. If a verified path appears, use the same description/endpoint as Glama; do not claim a Smithery listing before it exists.

**Status:** ❌ blocked / channel unavailable for self-serve; **verify** before any future submission.

Sources: [Smithery — the future](https://www.smithery.ai/future), [smithery.ai](https://www.smithery.ai/), [smithery.ai/new (404)](https://www.smithery.ai/new), [smithery.ai/docs/build/publish (404)](https://www.smithery.ai/docs/build/publish).

---

## 3. mcp.so

**What it is:** a large community MCP directory with a dedicated **Remote Servers** section ([mcp.so/remote-servers](https://mcp.so/remote-servers)) and per-listing setup configs for Claude, Cursor, VS Code, etc.

**Submission path:** [mcp.so/submit?type=remote-server](https://mcp.so/submit?type=remote-server) (the "Remote Server" tab; "MCP Server" is for repo-based local servers).

**Current mechanics (from the submit page, 2026-12-15):**
- Fields: repository URL (for the server tab), name, and for remote: the hosted endpoint URL + website URL + email + description. The page fetches details and asks you to review name, description, config, and tools before submitting.
- **Free path:** submit for review; listings go live after review (the home page states "Listings go live after review"). **Verify** the free path is still available — the submit page now foregrounds the paid option.
- **Paid option:** **$69 one-time**, published immediately without review, verified badge, featured/priority placement, dofollow project link. Do **not** pay this at launch unless there is a clear reason; start free, consider it only after the listing is proven useful and the landing is polished.
- One submission per email every 7 days? (That rule is on x402-list, not mcp.so — verify mcp.so's own limits.) Do not spam submissions.

**Prerequisites:** live remote URL, final website URL (landing), name, description, contact email, public repo (helpful, not strictly required for remote). For paid: payment method.

**What to write:**
- Name: Quant Graveyard
- Remote server URL: `https://YOUR-DOMAIN.example/mcp`
- Website: `https://YOUR-DOMAIN.example`
- Description (plain, ≤~160 chars): "Prior-art knowledge for quant research: 30 failure cards, 11 guides, 7 templates — callable by AI agents. Free preview; $0.01–$0.03/call."
- Tools/config: if the form fetches tools, confirm it shows `catalog`, `preview_ideas`, `search_graveyard`, `get_failure_card`, `get_template`, `get_playbook`, `prior_art_check`, `audit_trading_plan`, `get_bundle`; check pricing notes in the description (mcp.so may not display per-call prices).
- Setup config: remote URL; note "free tools; paid tools via x402 (USDC on Base)" so users are not surprised.

**Status:** ready-asset; **needs live URL + email** (owner); free-review path to verify; $69 optional. No submission made.

Sources: [mcp.so/submit](https://mcp.so/submit), [mcp.so remote servers](https://mcp.so/remote-servers), [mcp.so](https://mcp.so/).

---

## 4. PulseMCP

**Current status (2026-12-15): BLOCKED — submissions paused.**

- [pulsemcp.com/submit](https://www.pulsemcp.com/submit) says: "**Apologies, submissions and changes are temporarily paused.** ... In the meantime, if you have a server to share, publish it to the Official MCP Registry. That is the best first step even when we are not paused, and we will pick it up automatically once we are back." Last updated: **September 3, 2026**.

**What to do:** publish to the official MCP Registry; PulseMCP will pick it up when it reopens. Do **not** email/DM asking for a listing; do not claim it is listed. Check the submit page periodically (e.g. at each content release) and update `SUBMISSION-STATUS.md`.

**Status:** ❌ blocked; auto-import after official registry + reopen. **Verify** current status at submission time.

Source: [PulseMCP submit](https://www.pulsemcp.com/submit).

---

## 5. Secondary MCP directories (shortlist)

Only pursue after the core (official registry, Glama, mcp.so) is live. All are free unless noted; all require the public URL and most require a public repo. **Re-verify current terms before each submission** — these directories change often.

| Directory | Submission URL | What it asks for | Cost | Fit / notes | Our status |
|---|---|---|---|---|---|
| **mcpservers.org** (wong2 list's site) | [mcpservers.org/submit](https://mcpservers.org/submit) | Name, category, short description, repo/website URL, optional official-registry name, remote-connections checkbox, contact email | Free (review ≤2 weeks); optional $39 premium | Good reach; wong2/awesome-mcp-servers does **not** accept PRs and routes to this site. Remote checkbox covers us. | ready-asset; needs URL + email |
| **mcp.directory** | [mcp.directory/submit](https://mcp.directory/submit) | GitHub repo URL (only required), optional npm/PyPI, desc ≤100 chars, email | Free (publish ≤24h) | Auto-pulls README/tools/config; also imports from official registry — check if already listed before submitting; claim via email if imported. | needs repo; low effort |
| **MCP Market** | [mcpmarket.com/submit](https://mcpmarket.com/submit) | Repo URL + email ("MCP Server" tab) | Free queue (~4–6 weeks); $29 fast-track | Large claimed audience; free queue is slow; don't pay at launch. | needs repo; later |
| **MCPMarkets** | [mcpmarkets.com/en/submit](https://mcpmarkets.com/en/submit) | MCP Server or Agent Skill; GitHub URL + email + notes | Free (human review, few days) | Smaller sibling; auto-translated into 5 languages. | needs repo; later |
| **MCPHubs** | [mcphubs.ai/submit](https://www.mcphubs.ai/submit) | Type, name, short desc, logo, tags, URLs, detailed desc, use cases | Free | Team-reviewed; small. | needs logo + repo; later |
| **AgenticSkills** | [agenticskills.io/submit](https://agenticskills.io/submit) | MCP: name, repo/MCP URL, category, ≤200-char desc, tags, clients, author, email | Free (paid featured) | Selective; security-checked; "MCP URL" may fit remote. | verify; low priority |
| **Cursor Directory** | [cursor.directory/plugins/new](https://cursor.directory/plugins/new) | Sign in (GitHub/Google), plugin repo with `.mcp.json` / manifest | Free | Primary Cursor community discovery; needs a plugin repo. Cursor's official marketplace has limited new-publisher access (2026); community directory is the route. | needs plugin repo + sign-in; optional |
| **Cline MCP Marketplace** | [github.com/cline/mcp-marketplace](https://github.com/cline/mcp-marketplace) issue | Repo URL, 400×400 PNG logo, installability from README, reason | Free | Maintainer approval; repo appears stale (community report: untouched since Jun 2025). | skip / later |
| **Docker MCP Catalog** | [github.com/docker/mcp-registry](https://github.com/docker/mcp-registry) PR | Dockerfile in source repo, `server.yaml` (via `task wizard`), license MIT/Apache, test creds | Free | Reaches Docker Desktop MCP Toolkit; **needs Dockerfile** (we have none). Remote servers need hosted HTTP endpoint; license must be permissive. | not ready; later |
| **LobeHub Marketplace** | [lobehub.com/mcp](https://lobehub.com/mcp) via `lhm` CLI | LobeHub account, GitHub ownership, `lhm.plugin.json`, publish from repo | Free | Node ≥22 CLI; more setup. | later |
| **Kiro Registry** | [kiro.dev/registry/submit](https://kiro.dev/registry/submit/) | Form: MCP server, name, org, email, 3–4-word use case, public repo, optional logo | Free | Curated; no guaranteed listing. | later |
| **Kilo Marketplace** | [github.com/Kilo-Org/kilo-marketplace](https://github.com/Kilo-Org/kilo-marketplace) PR | Entry in repo (MCP Servers section) | Free | Reaches Kilo Code users. | later |
| **Raycast** | [github.com/raycast/extensions](https://github.com/raycast/extensions) PR | Entry in Raycast MCP Registry extension | Free | Consumes official registry already; likely redundant. | skip |
| **ChatGPT / Codex plugin directory** | [developers.openai.com/plugins/deploy/submission](https://developers.openai.com/plugins/deploy/submission) | Identity verification, plugin ZIP, automated scan, human review requiring test cases | Free | Heavy; crypto/payment tooling may face review friction; not a fit for a paid x402 API at launch. | skip |
| **Gemini CLI extension gallery** | [geminicli.com/docs/extensions/releasing](https://geminicli.com/docs/extensions/releasing/) | `gemini-extension.json` at repo root + GitHub topic `gemini-cli-extension`; daily crawler | Free | Community report: Gemini CLI replaced by Antigravity CLI for unpaid tier (Jun 2026); shrinking audience. | skip |
| **mcpfinder.org** | mcpfinder.org | Repo, permissive license, README ≥500 chars | Paid plans only ($10/$25) | No visible free tier; skip. | skip |
| **submitmcp.com** | [submitmcp.com](https://submitmcp.com) | Meta-resource tracking ~49 listing venues; `/directories.json`, `/llms.txt` | Free to read | Useful for re-checking venues; do not rely on its traffic estimates as fact. | reference |

**Recommendation:** do **mcpservers.org** + **mcp.directory** after the core; consider **MCP Market** free queue only if you're willing to wait; skip the rest unless they bring measurable traffic. Quality over spray: every directory needs the same consistent name/description/URL, and a stale listing is worse than none.

---

## 6. Consistency rules across directories

Use the exact strings from `submission-copy-blocks.md` §1:

- **Name:** Quant Graveyard
- **One-liner:** "Prior-art knowledge for quant research: failure cards, guides, and plan audits."
- **Short description (≤120):** "Prior-art knowledge for quant research: failure cards, guides, and plan audits — callable by AI agents."
- **Endpoint:** `https://YOUR-DOMAIN.example/mcp`
- **Website:** `https://YOUR-DOMAIN.example`
- **Price line:** "Free catalog/preview/sample; $0.01–$0.03 per call or $0.25 for everything; USDC on Base via x402; no login."
- **Exclusion line:** "Not a strategy, signal, data feed, or financial advice. Live and forward-tested strategies are excluded; no audited live payout record is claimed."
- **Contact:** `{{CONTACT_EMAIL}}` (role address; not personal PII).

**Never:** list a URL that is not live; use "listed" before approval; submit the same server twice; include wallet keys/secrets in any field; use a personal email/phone; add unverified claims ("featured", "trusted by", "X users").

---

## 7. Status summary

| Directory | Submitted? | Blocker |
|---|---|---|
| Glama | ❌ | live `/mcp` + official registry listing (auto) or direct connector review |
| Smithery | ❌ | channel closed / no self-serve path; monitor |
| mcp.so | ❌ | live URL + email; verify free review path |
| PulseMCP | ❌ | paused; auto-imports official registry when back |
| mcpservers.org | ❌ | live URL + email + repo |
| mcp.directory / MCP Market / others | ❌ | repo + optional logo; later |
| Cursor Directory / Docker / LobeHub / Kiro / Kilo | ❌ | plugin repo / Dockerfile / accounts; optional later |

**Verify before submission:** all directory prices, review times, and placement claims are as of 2026-12-15 and change frequently; re-read each submit page when you actually submit.
