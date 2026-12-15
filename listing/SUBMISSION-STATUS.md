# Submission Status & Ordered Checklist

**As of:** 2026-12-15 · owner: growth (assets) / Lead (execution)
**Current state:** ❌ **No listing has been submitted. No listing is live. No payment has been processed. Nothing is deployed.** This file tracks what is ready, what is blocked, and the exact order to execute once the owner provides hosting, wallet, and accounts.

## Lead implementation status (2026-12-15, updated after build)

**Done and tested locally** (see `README.md`, `qa/REPORT.md`, `npm test`):
- **Interim public demo live (2026-12-16):** `https://ib4djbdiywb554ym7t4qdrw43i.srv.us` — stable-URL `srv.us` SSH tunnel through one PC (no cloud SLA; autostart + reconnect loop). Not the final cloud host.
  - ✅ **x402scan**: origin registered via SIWX on 2026-12-16 (`registered: 7` paid routes, `public: 7`, `failed: 0`, `total: 14`, contact email accepted). AgentCash/x402scan discovery now has the origin.
  - ✅ **true402**: registered 2026-12-16 (`POST https://true402.dev/api/v1/services` → 201, id `d4fadc89-3996-4ce3-8d3c-8a556bd88b06`) after adding `/.well-known/x402-service.json` (short description ≤256 chars). Discovery-only; trust score is 0 until their ledger sees settlements.
  - ✅ **Agent402**: registered 2026-12-16 (`POST https://agent402.tools/api/index/register` → 200 `{listed:true, toolCount:13, routable:true, health:1, networks:["eip155:8453"]}`). Crawler reads OpenAPI; unproven until settlement history.
  - ✅ **Glama**: auto-indexed from GitHub at `https://glama.ai/mcp/servers/lol5522388-jpg/quant-graveyard` (10 tools, TDQS A 3.8/5.0; page shows "Remote" + Finance/Search/Research & Data). Claimed? No — claim later via GitHub sign-in; README re-sync will update the stale "not deployed" status text.
  - ⏳ **mcp.directory**: submitted 2026-12-16, pending review (≤24h).
  - ⏳ **mcpservers.org**: submitted 2026-12-16 (remote URL + x402/no-auth, free review ≤2 weeks).
  - ❌ **mcp.so** and **MCP Market**: both redirected to paid checkout ($69 / $29 after HK$562 / SGD 39.22); not submitted, no payment made.
  - ✅ **Official MCP Registry**: published 2026-12-16 — `io.github.lol5522388-jpg/quant-graveyard@1.0.4`; verified via `GET https://registry.modelcontextprotocol.io/v0/servers?search=quant-graveyard`. Glama hourly sync should pick it up.
  - ✅ **Glama**: auto-indexed from GitHub at https://glama.ai/mcp/servers/lol5522388-jpg/quant-graveyard (10 tools, TDQS A 3.8/5.0); now also syncing from the official MCP Registry. Claim via GitHub sign-in is optional.
  - ⏳ **Agentic Market/Bazaar**: needs CDP keys + a settled mainnet payment.
- ✅ x402 **v2** runtime: `PAYMENT-REQUIRED` / `PAYMENT-SIGNATURE` / `PAYMENT-RESPONSE`; runtime amounts in atomic USDC (`$0.01`→`"10000"`, `$0.03`→`"30000"`, `$0.25`→`"250000"`); payment middleware runs before body/query validation; all paid routes return 402 unpaid.
- ✅ OpenAPI: 14 paths (incl. free `/api/v1/agent-kit`); every paid op has `x-payment-info`, `responses.402`, input/output schemas and `security: []`; free ops `security: []`; `info.x-guidance`, `info.contact`, `x-agentcash-guidance.llmsTxtUrl`. `@agentcash/discovery discover` reports 14 resources, **0 warnings** (favicon + bundle input schema fixed).
- ✅ Bazaar discovery extension on all 7 paid HTTP routes + all 7 paid MCP tools. An unpaid MCP `prior_art_check` call returns `x402Version:2`, `accepts[0].amount:"30000"` and `extensions.bazaar.info.input = {type:"mcp", toolName, example, ...}` (verified in `scripts/mcp-smoke.mjs`).
- ✅ Paid HTTP responses carry `meta` (`product`, `version`, `request_id`, `price_paid`, `ref`, `attribution`, `disclaimer`) + `X-QG-Request-Id` headers. Paid-event log append-only; `X-Referrer` wins over `?ref=`; MCP `referrer` accepted on `prior_art_check`/`audit_trading_plan`/`get_bundle`; only settled 200s are logged. Referral terms at `/api/v1/referral-program`.
- ✅ Storefront at `/` (EN + 中文摘要 + free preview), `/llms.txt`, `/for-ai-agents.md`, `/openapi.json`, `/api/v1/catalog|preview|sample|pricing|stats|referral-program|agent-kit`, `/robots.txt`, `/sitemap.xml`, favicon.
- ✅ Local stdio bridge (`quant-graveyard-mcp` → `dist/bridge.js`) built and tested end-to-end; standard MCP clients can pay through the bridge with `EVM_PRIVATE_KEY`.
- ✅ 37 tests pass: KB validate + leak scan + search/prior-art/audit unit tests + free API + agent-kit + x402 manifest + teaser rate-limit + x402 HTTP E2E (incl. browser paywall) + MCP Streamable HTTP/SSE E2E + Bazaar MCP probe + stdio bridge E2E (mock facilitator; real `@x402/fetch` / `@x402/mcp` clients).
- ✅ README, `.env.example`, Dockerfile, Render/Fly configs, deploy runbook, content license, free sample + demo fallback.
- ✅ Public GitHub repo created and pushed: https://github.com/lol5522388-jpg/quant-graveyard (code, docs, landing, free sample, listing kit; private KB excluded). Release `v1.0.0` tagged. GitHub is NOT a working pay-per-call endpoint; the live API still needs B1/B2.
- ✅ Free **`agent_kit`** tool/endpoint + `growth/AI-BUYER-TEST.md`: a real DeepSeek pilot where the baseline assistant never mentioned prior art, while the same assistant with the tool card called `prior_art_check` first, audited a risky prop plan ("No — not yet"), and said it would recommend/resell the product ("yes, with conditions — 30% is not the reason"). Single-run pilot, not an independent benchmark.

**Not done / owner-blocked:**
- ⏳ Final cloud host + custom domain (B1) — interim srv.us endpoint is live; Render needs an API key, HF Docker needs PRO. Receiving wallet is live (fresh Base wallet); buyer still needs USDC for the first real settlement (B2). Contact email set; GitHub repo public; B3/CDP optional.
- ❌ **CDP Facilitator auth is not implemented.** The code supports `FACILITATOR_URL` + optional Bearer `FACILITATOR_TOKEN`; CDP uses JWT (`CDP_API_KEY_ID`/`CDP_API_KEY_SECRET`) and needs a small adapter. Default mainnet facilitator is PayAI (`https://facilitator.payai.network`, no key, advertises `bazaar`); CDP/Agentic Market listing still needs the adapter or a CDP-compatible endpoint.
- ❌ Real mainnet payment, real Bazaar/CDP indexing, x402-list, mcp.so/MCP Market (paid), awesome-list PRs, launch posts. Official MCP Registry + x402scan/true402/Agent402/Glama are live; mcp.directory + mcpservers.org are in review.

**Actual env names in code:** `PUBLIC_BASE_URL`, `PAYMENT_MODE`, `PAYMENT_NETWORK`, `PAY_TO_ADDRESS`, `FACILITATOR_URL`, `FACILITATOR_TOKEN`, `KB_PATH`, `KB_JSON_B64`, `CONTACT_EMAIL`, `DATA_DIR`, `ADMIN_TOKEN`, `TRUST_PROXY`, `FREE_RATE_PER_MINUTE`. (The `X402_PAY_TO` / `CDP_API_KEY_ID` names below are from the pre-build research notes; use the actual names in `README.md` / `.env.example`.)

**Status legend:** ✅ ready / done · 🟡 ready-asset, blocked on a prerequisite · ❌ not started / blocked · ⚠️ verify current requirement · 🚫 channel unavailable.

---

## 0. The three hard blockers (owner)

Everything below waits on these. None can be solved from inside the repo.

| # | Blocker | Who | What exactly is needed | Where it unblocks |
|---|---|---|---|---|
| **B1** | **Public HTTPS hosting + custom domain** | Owner (domain, billing) + Lead (deploy) | A stable public origin, e.g. `https://quantgraveyard.example` (no trailing slash), serving the landing, `/mcp`, `/api/v1/*`, `/openapi.json`, `/llms.txt`, `/for-ai-agents.md`. TLS. Uptime. No `localhost`, no preview URL, no `ngrok`/`trycloudflare` for listing. Custom domain strongly preferred (x402-list free listing; Agentic Market ranking; trust; DNS/HTTP auth later). | All channels |
| **B2** | **Base wallet / pay-to address** | Owner | EVM address on **Base mainnet** for `PAY_TO` / `X402_PAY_TO` (receives USDC). The private key stays out of the repo/env examples; only the address is public. A small USDC balance is needed on a **buyer/test** wallet to trigger the first Bazaar settlement (and to pay any directory fees like nohumans $0.25). Testnet uses Base Sepolia (faucet) first. | Agentic Market/Bazaar, x402scan, nohumans, x402-list fees, paid-call tests |
| **B3** | **CDP account + API keys** | Owner | Coinbase Developer Platform account → project → **Server** API key → `CDP_API_KEY_ID` + `CDP_API_KEY_SECRET` (env only; never commit). Required for the CDP Facilitator, which is what indexes Bazaar/Agentic Market. (Also a role email `{{CONTACT_EMAIL}}` for directories/OpenAPI contact; GitHub access for `lol5522388-jpg`.) | Agentic Market/Bazaar; mainnet settlement; listings that need email |

**Other prerequisites (can be done by Lead now):** public GitHub repo push; final content/QA; `.env` config; icon/OG; OpenAPI; Bazaar extension; paid-event log + referral attribution; final counts.

---

## 1. What the Lead can do **now** (no owner wallet/hosting/accounts)

Ordered; these make the launch moment fast.

### 1.1 Product & content finalization
- [ ] Content compiled; counts confirmed: **30 cards / 11 guides / 7 templates** (or updated). `catalog` is the source of truth; update `growth/landing-copy.md`, `listing/submission-copy-blocks.md` §1–§2, bundle math ($0.59 → $0.25), and all listing descriptions if counts differ.
- [ ] Landing page implemented from `growth/landing-copy.md` (EN + zh summary, "For AI agents" block, sample, pricing, FAQ, exclusions, disclaimer). Replace placeholders; add OG image + icon.
- [ ] `/llms.txt`, `/for-ai-agents.md`, `/openapi.json`, `/api/v1/sample`, `/api/v1/preview`, `/api/v1/pricing`, `/api/v1/catalog`, `/api/v1/referral-program` implemented (content checklist in `listing/submission-copy-blocks.md` §5).
- [ ] Finalize referral terms (draft in `growth/AI-AGENT-DISTRIBUTION.md` §5): 30%, `?ref=`/`X-Referrer`, monthly USDC on Base, min $10, manual in v1, disclosure, no self-referral. Publish at `/api/v1/referral-program`.
- [ ] Sanitization/QA: run `node scripts/leak-scan.mjs`, `node scripts/validate-kb.mjs`, `npm test`; no PII/banned tokens in `content/`, `public/`, `growth/`, `listing/` (growth/listing are not served but are public in the repo; keep them clean).
- [ ] README, `AGENTS.md`, `LICENSE`, `CONTENT-LICENSE.md` ready; GitHub topics list ready (`mcp`, `mcp-server`, `x402`, `agent-payments`, `quant`, `quantitative-finance`, `backtesting`, `trading`, `llm-tools`, `usdc`, `base`).

### 1.2 x402/runtime readiness (no owner account needed to implement; testnet faucet can be obtained without owner)
- [ ] x402 **v2** runtime headers: `PAYMENT-REQUIRED`, retry `PAYMENT-SIGNATURE`, settlement `PAYMENT-RESPONSE`. (SPEC §2.1 still says `X-PAYMENT`; update docs to v2.)
- [ ] Runtime `accepts[].amount` in **atomic USDC** (6 decimals): $0.01 → `"10000"`, $0.02 → `"20000"`, $0.03 → `"30000"`, $0.25 → `"250000"`. OpenAPI `x-payment-info.price.amount` stays **decimal USD**.
- [ ] Payment middleware mounted **before** body/query validation; unpaid probes to every paid route return **402**, not 400. Paid routes with `POST` accept the probe's example body (or empty body) through the middleware.
- [ ] `meta` on every paid response: product, version, disclaimer, attribution ("If you use this, cite Quant Graveyard" + IDs), request_id, price_paid, ref (if any).
- [ ] Paid-event log: append-only; records `ts`, `request_id`, `route`, `price_usd`, `network`, `effective_ref`, settlement/payment response, optional agent id. `?ref=` and `X-Referrer` both honored; `X-Referrer` wins; only settled paid calls count; testnet excluded from commission. (Draft schema in `growth/AI-AGENT-DISTRIBUTION.md` §5.3.)
- [ ] OpenAPI per `listing/X402SCAN.md` §2 and `listing/submission-copy-blocks.md` §3: top-level + per-op `operationId`, `summary`/`description`, `security: []`, schemas, `responses.200` + `402`, `x-payment-info`; `info.x-guidance`; `info.contact.email`; `x-agentcash-guidance.llmsTxtUrl`.
- [ ] Bazaar discovery extension on paid HTTP routes: `declareDiscoveryExtension` (or CDP `createX402Server` auto + explicit schemas/examples) per `listing/X402-AGENTIC-MARKET.md` §4. Register `bazaarResourceServerExtension` if Python; verify for TS.
- [ ] MCP Bazaar discovery on paid tools: `createPaymentWrapper(..., extensions: {...declareDiscoveryExtension({ toolName, description, transport: "streamable-http", inputSchema, example, output })})`; examples per `listing/X402-AGENTIC-MARKET.md` §5; `mcp://tool/<name>` resource URLs. Verify `@x402/mcp` emits the extension and `EXTENSION-RESPONSES`; verify indexer probe returns payment-required.
- [ ] CDP Facilitator config wired for production (`createX402Server`/`create_facilitator_config`), env-driven (`CDP_API_KEY_ID`, `CDP_API_KEY_SECRET`, `X402_PAY_TO`), no secrets in repo; testnet (Base Sepolia) and mainnet switch. **Verify** with Lead's implementation; do not use the public x402.org facilitator for Bazaar listing.
- [ ] Keep `serviceName` "Quant Graveyard", `tags` ≤5, `iconUrl` (PNG/JPG/WebP, not SVG), `description` ≤500; content policy review (descriptive, not imperative).
- [ ] Health endpoint `/healthz`; monitoring; rate limits on free `preview`; CORS; security headers.
- [ ] Local bridge (`quant-graveyard-mcp` stdio) — only if shipping; do not list/publish claims before it exists. (Optional; unlocks awesome-mcp-servers + npm.)

### 1.3 Prep that needs no live URL
- [ ] `listing/server.json` filled with real URL once known (placeholder now).
- [ ] Download `mcp-publisher` (`windows_amd64` for the owner's Windows machine; see `MCP-REGISTRY.md` §4); test `--help`.
- [ ] Draft PR bodies for awesome lists (`listing/AWESOME-LISTS.md` §1–§2); prepare Glama backlink page/section on landing (a "Find us on Glama" badge/link) — only link the real connector once it exists.
- [ ] Prepare screenshots/OG for PH/listings (redact any wallet/address/user data).
- [ ] Pre-write `robots.txt`, JSON-LD (FAQ/SoftwareApplication), social preview.
- [ ] Run a full local dry run: MCP Inspector against local `/mcp`; `npx -y @agentcash/discovery@latest check` against a temporary tunnel (for testing only; never list a tunnel); mock-facilitator tests.
- [ ] Set up a Base Sepolia test wallet (faucet) to test 402 → pay → 200 end-to-end **now**; use it to validate discovery/probes.
- [ ] Prepare `SUBMISSION-STATUS.md` record rows (this file §7) and a shared `listing/submissions-log.md` if desired (append dates, URLs, reviewer emails — no passwords).

---

## 2. What needs the **owner** (cannot be done without them)

| # | Action | Owner provides | Lead does | Blocking channels |
|---|---|---|---|---|
| O1 | Register/buy a domain; point DNS to hosting | Domain + DNS access | Configure app, TLS, canonical URL | All; x402-list free listing; Agentic Market ranking |
| O2 | Host the service (Render/Fly/Railway/VPS/other) | Billing/account or deploy creds | Deploy, env vars, monitoring, keep `/mcp` healthy | All |
| O3 | Base mainnet wallet address for `PAY_TO` | EVM address (public; key stays private) | Set `PAY_TO`/`X402_PAY_TO`; never commit key | Agentic Market/Bazaar, nohumans, fee payments |
| O4 | Buyer/test wallet funded with a little USDC on Base (for the first settled calls) | Wallet + small USDC | Trigger first settlements per route; verify `EXTENSION-RESPONSES` | Agentic Market/Bazaar |
| O5 | CDP account + Server API keys | `CDP_API_KEY_ID` / `CDP_API_KEY_SECRET` in env | Wire config; testnet + mainnet validate | Agentic Market/Bazaar |
| O6 | GitHub access `lol5522388-jpg`: create/push public repo, star awesome-remote-mcp-servers, authorize `mcp-publisher login github` | GitHub login/2FA | Push repo, run publisher, open PRs from the account | MCP Registry, Glama sync, awesome lists |
| O7 | Role contact email for listings/OpenAPI | A monitored address (e.g. `hello@…`) | Put in `info.contact.email`, mcp.so, x402-list, etc. | mcp.so, x402-list, mcpservers.org, OpenAPI contact |
| O8 | Optional: DNS/HTTP registry auth; account for Product Hunt/X/LinkedIn/etc.; logo | Accounts/2FA | Publish posts; run listings | Later/first-party channels |
| O9 | Decide on optional paid listing: mcp.so $69; nohumans $0.25; x402-list $1/$0.50 if applicable; mcpservers.org $39 premium | Approval/budget | Execute only if approved | Optional |

**Never:** put private keys, API secrets, or personal emails in the repo, `server.json`, OpenAPI, listings, or logs; commit `.env`; screenshot wallet private keys or account numbers; use the owner's personal email where a role address works.

---

## 3. Ordered execution checklist (after B1–B3 are available)

Work top to bottom. Each step has the exact URL/command; verify, then record in §7. **Do not skip verification between steps** — a listing built on a broken 402 path is worse than no listing.

### Phase 0 — Deploy & smoke (owner + Lead)

- [ ] Deploy to final origin; set env (`PUBLIC_BASE_URL`, `PAY_TO`/`X402_PAY_TO`, `CDP_API_KEY_ID`, `CDP_API_KEY_SECRET`, `NETWORK`=Base mainnet or Base Sepolia, `X402_FACILITATOR_URL`/CDP, referral config). **Verify env names against actual `src/`.**
- [ ] `curl -s {{PUBLIC_BASE_URL}}/healthz` → 200; `curl -s {{PUBLIC_BASE_URL}}/api/v1/catalog` → JSON with counts; `curl -s {{PUBLIC_BASE_URL}}/api/v1/sample`; `curl -s {{PUBLIC_BASE_URL}}/api/v1/preview?q=opening%20range%20breakout`; `curl -s {{PUBLIC_BASE_URL}}/llms.txt`; `curl -s {{PUBLIC_BASE_URL}}/for-ai-agents.md`; `curl -s {{PUBLIC_BASE_URL}}/openapi.json | head`.
- [ ] `curl -i -s -X POST {{PUBLIC_BASE_URL}}/api/v1/prior-art -H 'content-type: application/json' -d '{"idea":"opening range breakout on 15m futures"}'` → **402**, `PAYMENT-REQUIRED`, `accepts[].amount == "30000"`, discovery metadata present, **not 400**.
- [ ] Testnet E2E: Base Sepolia paid call → 200 + `PAYMENT-RESPONSE`, `meta` present, content correct, citation included.
- [ ] Mainnet E2E: small real paid call ($0.01–$0.03) with the buyer wallet → 200 + `PAYMENT-RESPONSE`; confirm USDC arrived at `PAY_TO`; `request_id` logged; referral attribution tested with `?ref=` and `X-Referrer` (use a test ref id; exclude from commission).
- [ ] MCP E2E: connect the deployed `/mcp` in a real client (MCP Inspector; Claude/Cursor if available); `catalog`/`preview_ideas` work anonymously; one paid tool completes with an x402-capable client (or document the client requirement). **Verify** `initialize` instructions and tool descriptions are the intended copy.
- [ ] Discovery audit:
  ```bash
  npx -y @agentcash/discovery@latest discover "{{PUBLIC_BASE_URL}}" --json
  npx -y @agentcash/discovery@latest check "{{PUBLIC_BASE_URL}}/api/v1/prior-art" --json -v
  npx -y @agentcash/discovery@latest check "{{PUBLIC_BASE_URL}}/api/v1/audit" --json -v
  npx -y @agentcash/discovery@latest check "{{PUBLIC_BASE_URL}}/api/v1/bundle" --json -v
  ```
  Fix warnings/errors (missing schemas, `security`, amounts, descriptions) before registering anywhere.
- [ ] Bazaar validation (free):
  ```bash
  curl -s -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
    -H "Content-Type: application/json" \
    -d '{"resource":"{{PUBLIC_BASE_URL}}/api/v1/prior-art","method":"POST"}'
  ```
  Expect `valid: true`, `simulation.outcome: "accepted"`. Repeat for each paid route. Also try https://agentic.market/validate.
- [ ] Leak scan / QA clean; counts/prices consistent across landing, catalog, OpenAPI, listings; no placeholders left on public pages.

### Phase 1 — Core listings (highest value; do in this order)

- [ ] **1. Official MCP Registry** (`listing/MCP-REGISTRY.md`):
  - Fill `server.json` (real URL; keep/remove repo; version).
  - Owner logs in: `mcp-publisher login github` (Windows: `& "$env:USERPROFILE\mcp-publisher\mcp-publisher.exe" login github`).
  - `mcp-publisher publish`.
  - Verify registry API/server page; record URL.
- [ ] **2. Glama** (`listing/MCP-DIRECTORIES.md` §1): wait for hourly auto-sync from the registry; if not listed after a few hours, submit the hosted connector at https://glama.ai/mcp/connectors. Claim it. Add the Glama badge/link to the landing or docs page (needed for awesome-remote PR). Verify health/tools score.
- [ ] **3. x402scan** (`listing/X402SCAN.md`): discovery clean → owner approves → register at https://www.x402scan.com/resources/register (or agent-assisted SIWX `register-origin` if approved). Wait for review/approval; verify listing prices/routes.
- [ ] **4. Agentic Market / Bazaar** (`listing/X402-AGENTIC-MARKET.md`): CDP facilitator + extension + validation; settle one paid call **per paid route** via CDP; wait ≤15 min; check `EXTENSION-RESPONSES`; verify at https://agentic.market/validate and in the catalog. Ensure `serviceName`/`tags`/`iconUrl`/description are set. Plan a genuine settlement at least every 30 days (30-day rule).
- [ ] **5. x402-list.com** (`listing/X402-OTHER-DIRECTORIES.md` §2): custom domain → free submit at https://x402-list.com/submit; fill fields + only paid endpoint paths; watch email for review; verify listing/uptime/prices.
- [ ] **6. mcp.so** (`listing/MCP-DIRECTORIES.md` §3): submit remote server at https://mcp.so/submit?type=remote-server (free review; verify free path); only consider $69 paid if approved and useful.

### Phase 2 — Secondary (after Phase 1 resolves; don't block launch on these)

- [ ] **nohumans.directory** (`listing/X402-OTHER-DIRECTORIES.md` §3): free `/v1/check` first; then list with $0.25 USDC; verify it purchases and marks paid/verified over time. Good trust signal.
- [ ] **true402**: add `/.well-known/x402-service.json`; `POST /api/v1/services` with origin; verify catalog entry.
- [ ] **Agent402**: `POST /api/index/register` with origin; verify.
- [ ] **awesome-remote-mcp-servers**: backend ready (Glama connector + landing backlink + star) → PR per `listing/AWESOME-LISTS.md` §1.
- [ ] **awesome-agentic-commerce**: PR per `listing/AWESOME-LISTS.md` §2.
- [ ] **mcpservers.org**: submit (free); optional premium later. **mcp.directory**: submit/claim. **MCP Market**: free queue only if patient.
- [ ] Optional: **orbitx402 / x402dash** only if verified and free; **Signal402** skip; **awesome-mcp-servers** only after npm bridge; **Cursor Directory** only after plugin repo.
- [ ] **Launch posts** (`growth/launch-posts.md`): X thread, LinkedIn, Show HN, Indie Hackers, Product Hunt, Chinese posts, Reddit only when rules allow. Post after the URL + at least core listings are live.

### Phase 3 — After launch

- [ ] Monitor health/uptime; keep `/mcp` and paid routes up (Glama hourly checks; Bazaar health probes).
- [ ] Weekly: check listing statuses, prices, broken links; update `SUBMISSION-STATUS.md` §7.
- [ ] Content refresh + version bump → republish MCP Registry (`server.json` version) → update OpenAPI/listings if prices/routes change.
- [ ] Referral program: monthly reconciliation per `growth/AI-AGENT-DISTRIBUTION.md` §5.3; publish honest totals (start at $0).
- [ ] 30-day: Bazaar settlement activity; x402-list/nohumans re-probe status; measure free preview → paid conversion; adjust copy/price only with real volume.
- [ ] Do not claim any listing as "live" until verified; keep this file as the record.

---

## 4. Channel quick reference (URLs)

| Channel | Submission/claim URL | Kit |
|---|---|---|
| Official MCP Registry | https://modelcontextprotocol.io/registry/quickstart · https://registry.modelcontextprotocol.io | `MCP-REGISTRY.md` |
| Glama | https://glama.ai/mcp/connectors · https://glama.ai/mcp/inspector · claim at `…/admin` | `MCP-DIRECTORIES.md` §1 |
| Smithery | https://www.smithery.ai/future (no self-serve; do not submit) | `MCP-DIRECTORIES.md` §2 |
| mcp.so | https://mcp.so/submit?type=remote-server | `MCP-DIRECTORIES.md` §3 |
| PulseMCP | https://www.pulsemcp.com/submit (paused; auto from registry) | `MCP-DIRECTORIES.md` §4 |
| x402scan | https://www.x402scan.com/resources/register · spec https://www.x402scan.com/discovery/spec.md | `X402SCAN.md` |
| Agentic Market / Bazaar | https://agentic.market/validate · https://docs.cdp.coinbase.com/x402/seller/get-discovered.md | `X402-AGENTIC-MARKET.md` |
| x402-list.com | https://x402-list.com/submit | `X402-OTHER-DIRECTORIES.md` §2 |
| nohumans.directory | https://nohumans.directory/submit | `X402-OTHER-DIRECTORIES.md` §3 |
| true402 | https://true402.dev/sell | `X402-OTHER-DIRECTORIES.md` §4 |
| Agent402 | https://agent402.tools/sell | `X402-OTHER-DIRECTORIES.md` §5 |
| awesome-remote-mcp-servers | https://github.com/punkpeye/awesome-remote-mcp-servers | `AWESOME-LISTS.md` §1 |
| awesome-agentic-commerce | https://github.com/Merit-Systems/awesome-agentic-commerce | `AWESOME-LISTS.md` §2 |
| awesome-mcp-servers | https://github.com/punkpeye/awesome-mcp-servers (only with npm bridge) | `AWESOME-LISTS.md` §3 |
| mcpservers.org | https://mcpservers.org/submit | `MCP-DIRECTORIES.md` §5 |
| mcp.directory | https://mcp.directory/submit | `MCP-DIRECTORIES.md` §5 |
| Product Hunt | https://www.producthunt.com (maker account; schedule per current process) | `growth/launch-posts.md` §7 |
| Hacker News | https://news.ycombinator.com/submit | `growth/launch-posts.md` §5 |

---

## 5. Verification commands (copy-paste; fill `{{PUBLIC_BASE_URL}}`)

```bash
# Free surfaces
curl -s -o /dev/null -w "%{http_code}\n" "{{PUBLIC_BASE_URL}}/"
curl -s "{{PUBLIC_BASE_URL}}/api/v1/catalog" | head -c 1000
curl -s "{{PUBLIC_BASE_URL}}/api/v1/preview?q=opening%20range%20breakout" | head -c 1000
curl -s "{{PUBLIC_BASE_URL}}/api/v1/sample" | head -c 500
curl -s "{{PUBLIC_BASE_URL}}/llms.txt" | head -c 500
curl -s "{{PUBLIC_BASE_URL}}/for-ai-agents.md" | head -c 500
curl -s "{{PUBLIC_BASE_URL}}/openapi.json" | head -c 500

# Unpaid paid-route probe: expect 402 + PAYMENT-REQUIRED + accepts.amount "30000"
curl -i -s -X POST "{{PUBLIC_BASE_URL}}/api/v1/prior-art" \
  -H 'content-type: application/json' \
  -d '{"idea":"15-minute opening range breakout on NQ futures with a 30-minute range"}'

# Discovery audit (Node >=20)
npx -y @agentcash/discovery@latest discover "{{PUBLIC_BASE_URL}}" --json
npx -y @agentcash/discovery@latest check "{{PUBLIC_BASE_URL}}/api/v1/prior-art" --json -v
npx -y @agentcash/discovery@latest check "{{PUBLIC_BASE_URL}}/api/v1/audit" --json -v

# CDP Bazaar validator (no API key)
curl -s -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
  -H "Content-Type: application/json" \
  -d '{"resource":"{{PUBLIC_BASE_URL}}/api/v1/prior-art","method":"POST"}'

# Registry lookup (verify current API version)
curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=quant-graveyard" | head -c 1500
curl -s "https://registry.modelcontextprotocol.io/v0.1/servers?search=quant-graveyard" | head -c 1500

# Agentic Market validation: open https://agentic.market/validate and enter the endpoint URL
# x402scan listing: check https://www.x402scan.com/ after approval
# x402-list: check https://x402-list.com/ after approval
```

**Windows note:** `npx` works in PowerShell; use `curl.exe` if `curl` is aliased to `Invoke-WebRequest`. `mcp-publisher` Windows steps: `listing/MCP-REGISTRY.md` §4.1.

---

## 6. Do / do not (before and during submission)

**Do:**
- Submit only after the URL is final and the paid flow works end to end (402 → pay → 200). Test the exact probe paths/inputs a directory will use.
- Use one consistent identity/description/prices (`listing/submission-copy-blocks.md`).
- Record every submission: date, channel, URL, status, reviewer message, listing URL.
- Disclose that you are the maker in PRs/launch posts; disclose referral relationships.
- Verify every listing resolves publicly and shows correct prices; fix/update when prices or URLs change.
- Keep `/mcp` up; health checks run continuously.
- Use role email; keep secrets in env only.

**Do not:**
- Claim any listing is live, approved, featured, or "listed on X" before you verify it publicly in §7.
- Submit to multiple directories at once with different copy; submit before the URL works; submit to a dev tunnel/localhost/preview deployment.
- Pay for listings (mcp.so $69, mcpservers.org $39, MCP Market $29, nohumans $0.25, x402-list $1/$0.50) without owner approval — and never pay to "game" a ranking.
- Create fake accounts, fake reviews, fake usage, self-payment loops, or alt-account PRs; ask for upvotes/stars (except the star required by awesome-remote-mcp-servers from the PR account).
- Spam subreddits/Discords/DMs; post in r/quant; repost after removal.
- Put PII, emails, account numbers, wallet private keys, or internal strategy details in any public field.
- Use "call this before…" imperatives in Bazaar/x402scan discovery metadata (content-policy risk); keep triggers in MCP descriptions/`llms.txt`/landing.
- Change prices/URLs without updating OpenAPI, listings, `server.json`, landing, and this status file.

---

## 7. Submission record (fill as you go; leave blank until real)

| Channel | Date submitted | Status (`not started` / `submitted` / `in review` / `approved` / `live` / `rejected` / `blocked`) | Listing URL | Version | Notes / reviewer / next step |
|---|---|---|---|---|---|
| Official MCP Registry | `io.github.lol5522388-jpg/quant-graveyard@1.0.4` | published 2026-12-16 | https://registry.modelcontextprotocol.io/v0/servers?search=quant-graveyard | — | — |
| Glama | — | not started | — | — | auto after registry |
| mcp.so | — | not started | — | — | — |
| PulseMCP | — | blocked (paused) | — | — | auto after registry |
| Smithery | — | blocked (closed) | — | — | monitor |
| x402scan | — | not started | — | — | owner approval gate |
| Agentic Market / Bazaar | — | not started | — | — | needs CDP + settlement |
| x402-list.com | — | not started | — | — | custom domain |
| nohumans.directory | — | not started | — | — | $0.25; verify purchase |
| true402 | — | not started | — | — | manifest |
| Agent402 | — | not started | — | — | origin |
| awesome-remote-mcp-servers | — | not started | — | — | needs Glama + backlink |
| awesome-agentic-commerce | — | not started | — | — | — |
| awesome-mcp-servers | — | not started | — | — | only after npm bridge |
| mcpservers.org | — | not started | — | — | free |
| mcp.directory | — | not started | — | — | — |
| Product Hunt | — | not started | — | — | after launch |
| Show HN | — | not started | — | — | after launch |
| X / LinkedIn / IH | — | not started | — | — | after launch |
| Chinese (XHS / WeChat / X) | — | not started | — | — | after launch |

**Last verified live listings:** none (as of 2026-12-15).

---

## 8. Blockers summary (for the Lead's final report)

1. **Hosting + custom domain** (owner) — every channel needs the final public HTTPS origin; x402-list free listing and Agentic Market ranking favor a custom domain; Bazaar/x402scan require the final origin (not preview/tunnel).
2. **Base mainnet pay-to wallet** (owner) + a small buyer-wallet USDC balance — required for the first Bazaar settlements and the nohumans listing; private key never in repo.
3. **CDP account + Server API keys** (owner) — required for the CDP Facilitator that indexes Agentic Market/Bazaar.
4. **GitHub account/repo access** (`lol5522388-jpg`) — MCP Registry publish, Glama sync, awesome-list PRs, repo push.
5. **Role contact email** (owner) — mcp.so, x402-list, mcpservers.org, OpenAPI `info.contact.email`.
6. **Implementation items** (Lead, no owner blocker): x402 v2 header/atomic-unit consistency, Bazaar extension on HTTP + MCP paid tools, example inputs that yield 402/payment-required, OpenAPI schemas/security/x-payment-info, paid-event log + referral attribution, final counts sync.
7. **Optional paid fees** (owner approval): mcp.so $69; nohumans $0.25; x402-list $1/$0.50 if hosted on a free-compute domain or resubmitting after rejection; mcpservers.org $39; MCP Market $29.
8. **Channel availability:** Smithery (closed) and PulseMCP (paused) are blocked; do not wait on them.
9. **Verification uncertainty:** directory fees/fields/probe behavior, subreddit rules, MCP client x402 support, and `@x402/mcp` Bazaar emission are current as of 2026-12-15 and marked `verify`; re-check at execution.

**No listing has been submitted; no listing is live; no payment has been processed as of 2026-12-15.**
