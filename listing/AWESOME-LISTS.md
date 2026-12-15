# Listing kit — awesome lists and PR-based directories

**Scope:** curated GitHub lists that accept pull requests (not forms). These are discovery + backlink surfaces for developers, agents, and AI search.
**Status:** ❌ no PRs opened; nothing merged as of 2026-12-15.
**Common prerequisites:** public GitHub repo `lol5522388-jpg/quant-graveyard` (pushed), live URL, **Glama listing** (required by the two punkpeye lists), and — for some — a native website page that links back to the Glama listing.
**Last researched:** 2026-12-15. **Verify each repo's current CONTRIBUTING/README before opening a PR** — formats and rules change.

---

## 0. Priority

| List | Fit for us | Needs | Priority | Status |
|---|---|---|---|---|
| **punkpeye/awesome-remote-mcp-servers** | ✅ remote-only MCP list — our exact shape | Glama **connector** listing + badge + website backlink; public endpoint answering `initialize`; GitHub star | **#1 list** | ready-asset; blocked on Glama + live URL |
| **Merit-Systems/awesome-agentic-commerce** | ✅ x402 ecosystem list | Public repo/site; concise PR with high-signal link | **#2 list** | ready-asset; blocked on live URL + repo |
| **punkpeye/awesome-mcp-servers** | ⚠️ only public-GitHub-repo installable servers; remote-only belongs in the remote list | A public repo **and** ideally an installable npm package (e.g. `quant-graveyard-mcp` stdio bridge); Glama backlink in README + PR | **#3** (only if the npm bridge ships) | not ready; remote-only for now |
| **wong2/awesome-mcp-servers** | ❌ no PRs; routes to mcpservers.org | Submit via [mcpservers.org](https://mcpservers.org/submit) (see `MCP-DIRECTORIES.md`) | via directory | — |
| **appcypher/awesome-mcp-servers** | ⚠️ PR-based; format/scope verify | Public repo; one-line entry; one PR per suggestion | later | verify |
| **Merit-Systems/awesome-x402** | ❓ repo returned 404 on 2026-12-15; the current x402 list appears to be `awesome-agentic-commerce` | — | **verify**; don't open a PR to a missing repo |
| **gold-402** (curated x402 directory, 24K Labs) | ⚠️ curated by maintainers; unclear submission path | Find contribution route on their repo/site; verify | later | verify |
| **TensorBlock / MobinX / toolsdk-ai / mcpHQ / stacklok** | ⚠️ community-reported lists; unverified | PR each; low traffic/unknown value | low | verify |
| **travisvn/awesome-claude-skills**, **awesome-dsh-plugin** | ❌ not applicable (skills / DSH plugins, not MCP servers) | — | skip | — |

**Rule of thumb:** three high-signal PRs (remote MCP list, awesome-agentic-commerce, and awesome-mcp-servers once the npm bridge exists) beat ten low-value ones. Do not spam maintainers; one PR per list; respond to review promptly; never ask for upvotes/stars beyond what CONTRIBUTING requires.

---

## 1. punkpeye/awesome-remote-mcp-servers — the right list for a remote server

**Repo:** [github.com/punkpeye/awesome-remote-mcp-servers](https://github.com/punkpeye/awesome-remote-mcp-servers)
**Why it fits:** "This list is for **remote** MCP servers: servers the provider hosts, that you connect to over a URL." Our product is remote-only at launch (`/mcp`), so `awesome-mcp-servers` explicitly routes us here.

### Requirements (from CONTRIBUTING, 2026-12-15)

1. **Reachable at a public URL.** The endpoint must answer an MCP `initialize` request; CI checks this on every PR.
2. **Usable by anyone.** Public sign-up is fine. Private, invite-only, and single-tenant endpoints are not. (Our free tools + paid x402 tools are publicly accessible; the handshake is not behind a paywall.)
3. **Speak Streamable HTTP or SSE.** Anything needing a local process is out of scope. (We speak Streamable HTTP at `/mcp`; legacy SSE at `/sse`.)
4. **Be listed as a Glama connector.** Every entry carries the connector badge; the connector must exist.
5. **Website backlink:** "We only merge PRs that show your website links back to your Glama connector listing. Put the URL of the page with the link in the PR description. A GitHub README or the Glama page itself doesn't count." → The **landing page** (or docs page) must contain a link to the Glama connector listing. This is a Lead/owner task: add a "Quant Graveyard on Glama" badge/link to the landing or docs page **after** the Glama connector exists.
6. **Star the repo** — "This is required — PRs are not merged unless the account opening them has starred the repo." The account opening the PR must star the repo. (Do it from the owner's account; don't ask others to star.)
7. **Entry format** — one entry, three lines (alphabetical within category; add a category only if nothing fits, and update the index):
   ```markdown
   - [Name](https://homepage.example) `https://mcp.example.com/mcp`
     [![Name MCP connector](https://glama.ai/mcp/connectors/NAMESPACE/NAME/badges/score.svg)](https://glama.ai/mcp/connectors/NAMESPACE/NAME)
     🔓 - One sentence describing what the tools do.
   ```
   - Name links to the **product homepage or docs**, not a GitHub repo.
   - Endpoint in backticks, exactly as a user pastes it.
   - Glama badge on line 2; `NAMESPACE/NAME` comes from the connector URL (do not guess).
   - Marker + ` - ` + one-sentence description ending in a period, **up to 120 characters**.
   - Markers: `🔓` no authentication, `🔑` API key/token, `🔐` OAuth.
8. CI labels the PR with endpoint reachability, detected auth, and badge resolution. Fix the entry if a check disagrees; don't argue with the check.

### Our entry (draft — fill after Glama connector exists)

```markdown
- [Quant Graveyard](https://YOUR-DOMAIN.example) `https://YOUR-DOMAIN.example/mcp`
  [![Quant Graveyard MCP connector](https://glama.ai/mcp/connectors/NAMESPACE/NAME/badges/score.svg)](https://glama.ai/mcp/connectors/NAMESPACE/NAME)
  🔓 - Prior-art knowledge for quant research: failure cards, guides, and plan audits; free preview, paid calls via x402.
```

Description length: 115 characters (≤120). **Marker choice:** our handshake/free tools are anonymous and paid tools charge per call via x402 (no API key, no OAuth). `🔓` (no authentication) is the closest fit — **verify with the maintainers** in the PR description: "No authentication for the MCP handshake or free tools; paid tools settle per call via x402 (USDC on Base); no API key/OAuth." If they prefer a different marker or a note, adjust rather than argue.

**Category:** pick the best existing category for "research / knowledge / finance" in the list; insert alphabetically. Check the README index and existing sections before choosing; if nothing fits, add a category **and** update the index (per CONTRIBUTING). Don't invent a category if a reasonable one exists.

### PR title/body

**Title:** `Add Quant Graveyard (remote MCP server, prior-art knowledge for quant research)`

**Body:**
```markdown
Adds Quant Graveyard to <category>.

- Homepage: https://YOUR-DOMAIN.example
- Endpoint: https://YOUR-DOMAIN.example/mcp (Streamable HTTP; no auth for initialize/tools/list; free tools anonymous; paid tools settle per call via x402 USDC on Base — no API key/OAuth)
- Glama connector: https://glama.ai/mcp/connectors/NAMESPACE/NAME
- Website backlink to the Glama connector: https://YOUR-DOMAIN.example/#glama (or the exact page URL where the badge/link appears)

Quant Graveyard is a prior-art knowledge API for quantitative trading research: 30 scoped failure cards, 11 guides, 7 templates, with scope, quantified evidence, death reasons, and next experiments. It is not a strategy, signal, or financial advice; live/forward strategies are excluded. Free preview at /api/v1/preview and sample at /api/v1/sample before any payment.

Declarations: no auth for handshake; paid calls via x402 (402 challenge, USDC on Base); no API key/OAuth. Entry follows the three-line format and is in alphabetical order within <category>. I have starred the repo from the account opening this PR.
```

**Before opening:** endpoint answers `initialize` from a clean client; Glama connector exists and badge resolves; website backlink is publicly reachable from the **page** (not GitHub README); starred; one PR only; no other changes in the diff.

**Status:** ❌ not submitted; **blocked on Glama connector + live landing page + backlink + public repo/star**. The most valuable awesome-list PR for us.

Sources: [CONTRIBUTING](https://raw.githubusercontent.com/punkpeye/awesome-remote-mcp-servers/main/CONTRIBUTING.md), [awesome-remote-mcp-servers](https://github.com/punkpeye/awesome-remote-mcp-servers).

---

## 2. Merit-Systems/awesome-agentic-commerce — the x402 ecosystem list

**Repo:** [github.com/Merit-Systems/awesome-agentic-commerce](https://github.com/Merit-Systems/awesome-agentic-commerce)
**Why it fits:** "Curated resources for the x402 ecosystem: specs, repos, standards, and community. Contributions welcome via pull requests." It is a high-signal x402 list (backed by Merit; includes x402scan, AgentCash router, facilitators, SDKs, example apps). **This is the current x402 awesome list**; `Merit-Systems/awesome-x402` returned **404** on 2026-12-15, so treat that path as nonexistent/renamed (`verify`).

**Contribution rules (from README):**
- "Add high-signal links: specifications, reference implementations, deep-dive posts, audits, and example apps."
- "Prefer primary sources and canonical specifications."
- "Submit a PR with a concise description; group items under existing sections when possible."

**Where to add us:** the list's sections include *Official Resources*, *Ecosystem*, *Facilitators & Networks*, *Open Source & SDKs*, *Standards and EIPs*, *Tutorials & Guides*, *Example Apps*, *Security & Ops*, *Benchmarks & Analysis*, *Videos*, *Podcasts & Media*, *Community*, *Contributing*, *License*. Our product is a live paid API + MCP server: the best fit is **Ecosystem** (next to x402scan/Agentic Market analytics) or **Example Apps** (a real paid API). **Verify** the current section ordering/format and pick the closest; ask in the PR description if unsure. Do not add it under "Open Source & SDKs" unless the repo itself is the contribution (it is code too, but the product is the service).

**Entry draft (Ecosystem or Example Apps):**
```markdown
- [Quant Graveyard](https://YOUR-DOMAIN.example) — Prior-art knowledge API for quant research: scoped failure cards, methodology guides, and templates; callable as a remote MCP server and x402 HTTP API (free preview; $0.01–$0.25 per call, USDC on Base). Not a strategy, signal, or financial advice; live/forward strategies excluded.
```

**PR title:** `Add Quant Graveyard — prior-art knowledge MCP/x402 API for quant research`
**PR body:** one paragraph: what it is, why it is high-signal (executed negative results: 33 futures markets × 7 years, 1,560+ variants; scoped verdicts + citations; agent-callable), links (live URL, docs, GitHub), and a note that paid calls use x402 (free preview/sample). Disclose you are the maker. No marketing language.

**Prerequisites:** public repo (the PR link should resolve), live URL, paid flow tested. **No Glama badge required** for this list.
**Status:** ❌ not submitted; **blocked on live URL + public repo**. Ready-asset.

Sources: [awesome-agentic-commerce README](https://raw.githubusercontent.com/Merit-Systems/awesome-agentic-commerce/master/README.md).

---

## 3. punkpeye/awesome-mcp-servers — only after the npm stdio bridge ships

**Repo:** [github.com/punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers)
**Scope:** "This list is for servers with a public GitHub repository — something you install and run yourself. If your server is remote-only (just a hosted URL, no installable package), it belongs in awesome-remote-mcp-servers instead."

**So at launch (remote-only): do not PR here.** Only consider it if/when:
- a **local stdio bridge** (`quant-graveyard-mcp` npm package per SPEC §2.2) is published and installable, **and**
- the public repo contains it and the README documents install/config.

**Requirements:**
- **Backlink to your Glama listing** — "PRs must include a backlink to your https://glama.ai/mcp/servers MCP server listing. It can be a backlink from your website or badge included in the README... Backlinks are checked before merging the PR."
- Public GitHub repo, installable package, entry in the right category, alphabetical, one server per line, concise accurate description.
- If the server is listed as a Glama **server** (from GitHub repo), the badge is `glama.ai/mcp/servers/<owner>/<repo>`; if listed as a **connector**, use the connector URL. Verify which shape the list expects for a hybrid (remote + local bridge) and follow the maintainers' guidance.

**Entry draft (format check against README before use):**
```markdown
- [quant-graveyard](https://github.com/lol5522388-jpg/quant-graveyard): Prior-art knowledge for quant research — failure cards, guides, and plan audits; MCP server + x402 API. Free preview; paid calls $0.01–$0.25.
```

**Prerequisites:** npm package published, public repo, Glama server/connector listing + backlink, README section linking the Glama listing. **Status:** ❌ not ready (no npm package yet); optional. **Do not** submit a remote-only server here — it will be redirected/rejected.

Sources: [CONTRIBUTING](https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/CONTRIBUTING.md).

---

## 4. wong2/awesome-mcp-servers — submissions go to mcpservers.org

The README says it **does not accept PRs**; submissions are handled via [mcpservers.org/submit](https://mcpservers.org/submit). See `MCP-DIRECTORIES.md` §5. Treat "listing on mcpservers.org" as the action; do not open a PR to wong2's repo.

Source: [wong2/awesome-mcp-servers](https://github.com/wong2/awesome-mcp-servers).

---

## 5. Other PR-based lists (later / verify)

| Repo | Reported submission | Notes | Status |
|---|---|---|---|
| **appcypher/awesome-mcp-servers** | PR: one line at bottom of the relevant category, alphabetical, one PR per suggestion, clean spelling/whitespace | Established list; format from CONTRIBUTING (verify current). | later; verify |
| **TensorBlock/awesome-mcp-servers** | PR | Community-reported; unverified (MAD Bounty, Nov 2026). | low; verify |
| **MobinX/awesome-mcp-list** | PR | Community-reported; unverified. | low; verify |
| **toolsdk-ai/toolsdk-mcp-registry** | PR | Community-reported; unverified. | low; verify |
| **mcpHQ/awesome-mcp-servers** | PR (data/servers.json) | Community-reported; unverified. | low; verify |
| **stacklok/toolhive-catalog** | PR | Community-reported; unverified. | low; verify |
| **gold-402** | Curated x402 directory by 24K Labs (300+ handpicked entries; backed by CDP Bazaar/Agentic Market catalog) | Find the current repo/submission process; do not assume. | verify |
| **travisvn/awesome-claude-skills** | PR (skills) | Strict "no SaaS wrappers"/social-proof rules; not an MCP server list. | skip |
| **awesome-dsh-plugin** | PR (DSH plugins) | Only for DeepSeek Harness plugins; N/A. | skip |

**Don't** open PRs to all of these at once. Pick 1–2 with real traffic/editorial quality; keep PRs clean and respond quickly.

---

## 6. PR hygiene and rules

- **One change per PR** (one entry), clear title, disclose you are the maker, link the backlink page in the description where required.
- **Star if required** (awesome-remote-mcp-servers requires the PR account to have starred); never ask others to star or upvote.
- **Match the format exactly** (alphabetical order, line breaks, markers, badge syntax); a malformed entry wastes a review cycle.
- **Verify every link resolves** (`initialize` endpoint, Glama badge, homepage, backlink page) before opening.
- **No marketing language** in the entry; one factual sentence ending in a period (≤120 chars for the remote list).
- **Don't DM maintainers** with the link unless the CONTRIBUTING asks; use the PR thread.
- **If rejected:** ask for the reason, fix, and wait; do not reopen the same PR repeatedly or argue.
- **Keep the entry updated** if the URL/name/price changes; remove it if the product changes shape.

---

## 7. Status summary

| List | Submitted? | Blocker |
|---|---|---|
| awesome-remote-mcp-servers | ❌ | Glama connector + live landing + backlink + public repo/star |
| awesome-agentic-commerce | ❌ | live URL + public repo |
| awesome-mcp-servers | ❌ | npm stdio bridge + public repo + Glama backlink |
| wong2 | — | via mcpservers.org |
| awesome-x402 | — | repo 404; verify (likely renamed to awesome-agentic-commerce) |
| appcypher / others / gold-402 | ❌ | later; verify |

**None of these are live.** Re-verify all formats/rules at PR time.
