# Listing kit — other x402 directories and AgentCash

**Scope:** x402 discovery channels beyond Agentic Market/Bazaar (`X402-AGENTIC-MARKET.md`) and x402scan (`X402SCAN.md`).
**Status:** ❌ no submissions performed; nothing here is live as of 2026-12-15.
**Common prerequisites:** live public HTTPS origin, working x402 v2 paid routes (402 challenge, atomic units, `PAYMENT-REQUIRED` / `PAYMENT-SIGNATURE` / `PAYMENT-RESPONSE`), a complete `/openapi.json` (most directories read it or the 402 body), and a real paid call tested on Base mainnet (or Base Sepolia for staging where accepted).
**Last researched:** 2026-12-15. **Verify every directory's terms/prereqs at submission** — this ecosystem changes weekly.

---

## 0. Priority and honesty

**Do these after the core four** (Official MCP Registry → Glama → x402scan → Agentic Market/Bazaar):

1. **x402-list.com** — human-reviewed directory with real traffic; free on a custom domain; good fit.
2. **nohumans.directory** — pays your endpoint with real USDC and publishes results; a paid-verified badge is a genuine trust signal (costs $0.25 USDC; verify current terms).
3. **true402** — free, low friction; requires a well-known manifest; third-party listings rank low (their own ledger), so it is discovery-only.
4. **Agent402** — free origin registration; reads OpenAPI/manifest; low friction.

**Lowest priority / skip unless free time:** orbitx402, x402dash, Signal402, 402index, x402.direct, agent-tools.cloud, paid directories. Do **not** spray every directory: inconsistent or stale listings hurt trust, and each extra channel needs maintenance (prices, URL changes, 30-day/health rules, paid fees).

**AgentCash (Merit):** no separate x402 listing — AgentCash's catalog is built from **x402scan** and **mppscan**. Getting listed on x402scan is the action; MPP support is optional and not planned for v1 (see §1).

---

## 1. AgentCash / mppscan (Merit Systems)

**What it is:** AgentCash is a CLI and agent skill that gives an agent one balance (USDC on Base/Solana/Tempo) to discover and pay for APIs; it reads the open marketplace of merchants listed on [x402scan](https://x402scan.com) and [mppscan](https://mppscan.com). Merit's docs say AgentCash connects to "3,200+ premium APIs"; "any developer can add their own services to be immediately accessible".

**How to appear:**
- **x402:** get listed on **x402scan** (see `X402SCAN.md`). No separate AgentCash listing form for x402 services.
- **MPP (Machine Payments Protocol, Stripe/Tempo):** a separate protocol; listing via [mppscan.com/register](https://www.mppscan.com/register). Our product is x402-only at launch; adding MPP would require implementing MPP payment support (e.g. `@agentcash/router` or MPP SDK) and its credentials. **Not in v1 scope** — do not claim MPP support or an mppscan listing.
- **Discovery quality:** AgentCash's docs emphasize `openapi.json` + `llms.txt` as how agents find and call APIs; structure them well (we are). They also note identity/wallet signatures for returning buyers — we do not need accounts for our per-call model.
- **Router:** `@agentcash/router` is an open-source TS library that wraps routes in x402+MPP, publishes discovery docs, and registers to x402scan/mppscan. Our Lead's stack is `@x402/*` + Express and may not need the router; do not add a second framework just for listing. The discovery requirements are the same.

**Prerequisites:** x402scan listing; a working `openapi.json` + `llms.txt`; no separate account.
**What to write:** nothing new — consistency with x402scan docs. If an AgentCash-specific prompt/README is useful, point to `/for-ai-agents.md` and `/llms.txt`.
**Status:** ❌ follows x402scan (not yet listed). **Verify** that AgentCash indexes x402scan automatically at submission time; check `https://agentcash.dev/docs` and the AgentCash merchant docs.

Sources: [AgentCash docs — What is AgentCash](https://agentcash.dev/docs/index.md), [Sell to agents](https://agentcash.dev/docs/sell-to-agents.md), [AgentCash merchants guide](https://agentcash.dev/merchants.md), [Merit — Introducing @agentcash/router](https://merit.systems/blog/introducing-router), [mppscan](https://www.mppscan.com/register).

---

## 2. x402-list.com

**What it is:** an independent x402 directory (not affiliated with Coinbase or the x402 Foundation) tracking endpoint pricing, monitored health, and observed settlement activity. Snapshot on 2026-12-15: **1,770 services**, 14,951 endpoints, 1,646 answering, 93.0% average uptime, 32,369 distinct on-chain buyers in 30 days. It has an MCP server (`https://mcp.x402-list.com/mcp`, `npx -y x402-list-mcp`) and `/llms.txt` / `/openapi.json`.

**Submission path:** [x402-list.com/submit](https://x402-list.com/submit) (form) or their API ([x402-list.com/api](https://x402-list.com/api)).

**Current requirements (from the submit page, 2026-12-15):**
- **Fields:** service name, service base URL, website URL (must be the product's own site/docs — not a repo, social profile, or hosting page), your email, category (AI / Blockchain / Compute / Content / Data / Finance / Verification / Other), description, **endpoint paths** (one per line; `POST /path` or `GET /path`; bare paths tried as GET first; each probed for HTTP 402), optional notes.
- **Probe:** after submission, they automatically probe the listed endpoints for valid HTTP 402 responses, then **manually review** before listing. Services must respond with **HTTP 402 + a valid x402 `accepts[]` payload** on protected endpoints.
- **Hosting restrictions (important):**
  - A service URL on a **free compute host** (`vercel.app`, `workers.dev`, `fly.dev`, and similar) can only be submitted **through the API**, with a **one-off $1 x402 payment on Base** (buys a place in the human review queue; not a listing; non-refundable).
  - A service URL on **static-only hosting** (`github.io`, `gitlab.io`, `surge.sh`, `neocities.org`, `r2.dev`, and similar) or a **dev tunnel** (`ngrok`, `trycloudflare`, and similar) is **not accepted at any price**. The website URL can be anywhere except a dev tunnel.
  - → **Use a custom domain** if possible: free submission, better trust, and needed for Agentic Market ranking anyway. If deploying on Fly/Vercel/Workers without a custom domain, budget $1 and use the API.
- **Resubmission fees:** a **$0.50** x402 payment applies when the latest submission from your email/for this URL was **rejected less than 14 days ago** (non-refundable; re-arms on each reject). First submission, a pending/approved latest submission, or >14 days after rejection are free. Stacking with the free-compute fee can total $1.50. Needs an x402 client → submit programmatically via API. → **Get it right the first time**: verify 402 on every endpoint before submitting.
- **Limits:** one submission per email every 7 days (services vs facilitators tracked separately); pending submissions auto-rejected after 7 days and you are emailed either way. Use a monitored role email; watch for the acceptance/rejection email.
- **What gets listed:** the service + its endpoints/health/settlement activity.

**Prerequisites:** live public origin on a custom domain (preferred), 402 on every endpoint path, valid `accepts[]`, website URL, role email, Base wallet only if paying a fee ($1 free-compute or $0.50 rejection resubmission).
**What to write:**
- Name: Quant Graveyard
- Base URL: `https://YOUR-DOMAIN.example`
- Website URL: `https://YOUR-DOMAIN.example` (landing; not GitHub)
- Category: **AI** (or Data; AI is the best fit for agent-facing knowledge)
- Description: "Prior-art knowledge for quant research: scoped failure cards, methodology guides, and templates, callable by AI agents. Free catalog/preview/sample; paid calls $0.01–$0.25 via x402 (USDC on Base). Research and education, not financial advice; no live/forward strategies."
- Endpoint paths (one per line; **only paid endpoints** — every listed path is probed for 402; do not list free endpoints here):
  ```
  GET /api/v1/cards/intraday-orb-pdh-1344
  GET /api/v1/guides/prop-firm-math
  GET /api/v1/bundle
  POST /api/v1/prior-art
  POST /api/v1/audit
  ```
  **Verify** which endpoints the probe can call successfully: for `POST`, the probe may send an empty body; ensure an empty/example body still yields **402** (payment middleware before validation). For path params, use a concrete known ID (e.g. `intraday-orb-pdh-1344`, `prop-firm-math`). If probes must pass a body, list only endpoints that work with the probe behavior, or use fixed-shape paths. Do **not** list `/api/v1/search` if the probe doesn't send `q` and the route returns 400 before 402 — fix the middleware first.
- Notes: "Free preview/sample at /api/v1/preview, /api/v1/sample; docs at /for-ai-agents.md; MCP at /mcp; no login; prices $0.01–$0.25; paid calls settle on Base USDC via x402."

**Status:** ✅ ready-asset; **needs hosted custom domain + role email**; no wallet if custom domain (needs a wallet only if paying fees). Not submitted. **Verify** current fee rules and the probe behavior for POST at submission (re-read `/submit`).

Sources: [x402-list.com](https://x402-list.com/), [x402-list.com/submit](https://x402-list.com/submit), [x402-list.com/api](https://x402-list.com/api), [x402-list.com/methodology](https://x402-list.com/methodology).

---

## 3. nohumans.directory

**What it is:** a machine-readable registry of paid x402 APIs "checked by buying from them". It probes listings and **pays them with real USDC on Base**, checks delivery against the seller's declared terms, and publishes outcomes including failures. It has an MCP server (`https://nohumans.directory/mcp`) and a paid-verification/reputation system. Snapshot (2026-12-15): 9,244 endpoints tested with real USDC, 6,622 delivered on the latest attempt, 9,918 verified live/asking for payment of 10,595 listings.

**Submission path:** [nohumans.directory/submit](https://nohumans.directory/submit) (human) or API:

```bash
# Free check first: tells you whether the endpoint would verify and whether the fee is due; charges nothing.
curl -s -X POST https://nohumans.directory/v1/check \
  -H 'content-type: application/json' \
  -d '{
    "name": "Quant Graveyard",
    "description": "Prior-art knowledge API for quant research: failure cards, guides, and plan audits.",
    "endpoint_url": "https://YOUR-DOMAIN.example/api/v1/prior-art",
    "category": "data.finance",
    "price_amount": 0.03,
    "sample_query": "https://YOUR-DOMAIN.example/api/v1/prior-art?idea=opening%20range%20breakout"
  }'

# Then list (same body):
curl -s -X POST https://nohumans.directory/v1/listings \
  -H 'content-type: application/json' \
  -d '{ ...same body... }'
```

**Current terms (from the site, 2026-12-15; verify):**
- **Every new listing is $0.25 USDC over x402** (since 2026-10-26) and includes **one real purchase of your endpoint when it quotes up to $0.05**. Our calls are $0.01–$0.03, so the included purchase applies; the $0.25 is paid by the seller (needs a wallet).
- New listings start `unverified` and are probed within 5 minutes; **three consecutive passes earn `verified`**. Listings are re-probed at varying intervals; "paid_verified" requires a real USDC purchase that delivered. Listings that fail purchases can be flagged; reputation is longitudinal.
- They buy listings again over time; each record shows the latest purchase and Base transaction. Their purchase may call the endpoint with a sample query — make sure `/api/v1/prior-art` (or whichever endpoint you submit) accepts the `sample_query`/GET form **and** returns the result after payment. **Verify** whether their `sample_query` is used for the real purchase and how the paid call is constructed (they use an x402 client).
- Category is seller-declared (e.g. `data.finance`; check their category list on `/sellers` or `/submit` — verify the exact allowed values).
- **No paid ranking**; ranking is not for sale.

**Prerequisites:** live endpoint that works for a real paid purchase; Base wallet to pay the $0.25 x402 listing fee (or the buyer's wallet if the listing flow pays differently — verify); a `sample_query` that works. A GET-style paid call is easiest for automated verification; our `GET /api/v1/prior-art?idea=...` and `GET /api/v1/cards/...` are good candidates. Keep the `price_amount` honest (the 402 terms must match).
**What to write:**
- Name: `Quant Graveyard`
- Description: "Prior-art knowledge API for quantitative trading research: scoped failure cards, methodology guides, and templates; verdicts with evidence and next experiments."
- Endpoint: `https://YOUR-DOMAIN.example/api/v1/prior-art` (or `/api/v1/cards/intraday-orb-pdh-1344` — a deterministic GET that returns a full card; easier for a verification purchase to judge delivery)
- Category: finance/data (verify allowed values)
- Price: `0.03` (or the actual price of the submitted endpoint)
- Sample query: a GET URL with `?idea=...` if the endpoint supports GET; otherwise the API's expected sample. **Verify** the field semantics.
- If they support a manifest/`/llms.txt`, keep them consistent.

**Status:** ⚠️ ready-asset; **needs live paid endpoint + wallet ($0.25) + verify API/fields**. Optional but valuable: a real paid-verified badge is a strong trust signal. Do this after the core four are live and after the first real paid call on mainnet.

Sources: [nohumans.directory](https://nohumans.directory/), [nohumans methodology](https://nohumans.directory/methodology), [nohumans submit](https://nohumans.directory/submit), [nohumans llms.txt](https://nohumans.directory/llms.txt).

---

## 4. true402 (true402.dev)

**What it is:** a free x402 registry/explorer; sellers publish a `/.well-known/x402-service.json` manifest and POST their origin; it indexes them and ranks by settlement history it can see in its own ledger. Buyers pay the seller directly; true402 takes no cut and never holds funds.

**Submission path:**
1. Serve `https://YOUR-DOMAIN.example/.well-known/x402-service.json`:
   ```json
   {
     "x402": "1.0",
     "name": "quant-graveyard",
     "capabilities": ["data", "research", "quant", "prior-art"],
     "pricing": { "currency": "USDC", "base": "0.01", "unit": "request" },
     "payment": {
       "address": "{{PAY_TO}}",
       "chain": "base",
       "facilitator": "https://api.cdp.coinbase.com/platform/v2/x402"
     },
     "endpoint": "https://YOUR-DOMAIN.example/api/v1/prior-art"
   }
   ```
   *(Verify the exact manifest schema and facilitator value against [true402.dev/sell](https://true402.dev/sell) and their `/docs/api`; the docs example uses a facilitator URL, and `pricing.base` is a string.)*
2. Register (free):
   ```bash
   curl -s -X POST https://true402.dev/api/v1/services \
     -H 'content-type: application/json' \
     -d '{"url":"https://YOUR-DOMAIN.example"}'
   ```
   The URL must be the bare **origin** over https (no path/query); the registry fetches `/.well-known/x402-service.json` from it (SSRF-guarded) or falls back to a manifest included in the body.
3. Update: edit the manifest and register again (free), or `POST /v1/services/{id}/update` with the new manifest for $0.01 paid from the listing's current payout wallet (also how to switch payout address without editing the manifest).

**Honest limitation (from their own page):** third-party listings currently score **zero** on their Trust Score because the signals come from true402's own payment ledger and buyers pay the seller directly; among zero-score listings, order is fixed (their own stalls first, then oldest registration, then id). So it is **discovery-only** — the machine-readable catalog and `/.well-known` manifests are what agents might read. Do not expect ranking benefit.
**Prerequisites:** public origin, `/.well-known/x402-service.json` served, paid endpoint, `PAY_TO` address (not funded; only receiving), no account.
**What to write:** manifest as above; name `quant-graveyard` (lowercase-hyphenated, per their example); capabilities short; pricing honest; endpoint = one canonical paid endpoint (e.g. `POST /api/v1/prior-art` or `GET /api/v1/bundle`); facilitator = the one we actually settle through (CDP).
**Status:** ⚠️ ready-asset; **needs hosted URL + manifest (Lead can add a static `.well-known` route) + wallet `PAY_TO` for the manifest**. Free; low priority (#3). **Verify** manifest schema and whether `endpoint` should be POST or GET.

Sources: [true402.dev/sell](https://true402.dev/sell), [true402.dev/docs/api](https://true402.dev/docs/api) (verify), [true402.dev/guides/x402-bazaar](https://true402.dev/guides/x402-bazaar).

---

## 5. Agent402 (agent402.tools)

**What it is:** an x402 + MPP marketplace/seller index with a "Smart Order Router" and leaderboard; sellers list for free, keep their own paywall, buy directly from the seller's wallet; they claim no signup, no review queue, 0% cut, $0 listing fee.

**Submission path:** [agent402.tools/sell](https://agent402.tools/sell) → form, or:
```bash
curl -s -X POST https://agent402.tools/api/index/register \
  -H 'content-type: application/json' \
  -d '{"origin":"https://YOUR-DOMAIN.example"}'
```
The crawler reads your manifest/OpenAPI at once and re-probes every 30 minutes for health (unpaid; never as a paid call). Their FAQ says candidates are shortlisted by how well they match a task, and the router sends buyers to a seller once routes show settled payments from several independent buyers; a seller with no settlement history is tried only after proven candidates, capped at $0.05 a call on Base (at most $0.25/day per seller, $5/day total), flagged unproven.

**Prerequisites:** public origin, valid 402 on the paid routes, a manifest/catalog they can read (OpenAPI; verify whether `/.well-known/x402` is also read), no account, no fee.
**What to write:** origin only; ensure OpenAPI route descriptions are accurate (their router's match text may come from OpenAPI operation descriptions — see community note: "the indexed paid-operation name/description came from OpenAPI"). Keep the free routes marked `security: []`; paid with `x-payment-info`.
**Status:** ⚠️ ready-asset; **needs live URL + OpenAPI**; low priority (#4). **Verify** the exact register endpoint/body and crawling behavior at submission (`/api/index/register` per their FAQ/docs).

Sources: [agent402.tools/sell](https://agent402.tools/sell), [agent402.tools/docs/FAQ](https://agent402.tools/docs/FAQ), community note (The Colony, Nov 2026).

---

## 6. orbitx402 (orbitx402.com)

**What it is:** an x402/Solana discovery layer, reported to read `/.well-known/x402` itself.
**Submission path (community-reported, Nov 2026):** `POST https://api.orbitx402.com/api/servers/register` with `{url, title, description}`; no account, no fee, no review queue.
**Caveats reported:** first call may answer **504** after 10s and still have registered; a retry returns **409 {"error":"Server already registered"}**; a 504 means unknown — confirm with `GET https://api.orbitx402.com/api/servers?search=<domain>` before retrying. Registration ≠ indexed: rows can come back with `resourceCount: 0`/`resources: []` while others are populated.
**Prerequisites:** hosted URL that serves `/.well-known/x402` (or an OpenAPI? verify); no wallet/account. **Note:** their docs describe a Solana discovery layer; our product is Base-x402. Listing may be low-value or incompatible.
**Status:** ⚠️ low priority / **verify**; do not spend time until the core listings and higher-fit directories are live. If submitting, verify the origin appears in the detail endpoint, not just the search row.

Source: community field notes (The Colony, Nov 2026); orbitx402.com (verify current docs).

---

## 7. x402dash (x402dash.com)

**What it is:** an x402 directory, reported to probe with GET.
**Submission path (community-reported, Nov 2026):** `POST https://api.x402dash.com/v1/register` with `{url, name, description, category, tags, contact}`; rate-limited to ~5/hour per IP; free.
**Caveat reported:** it probes with **GET** and wants the **`accepts` array in the 402 body**. A pure x402 v2 server that puts terms only in the `PAYMENT-REQUIRED` header gets rejected until the terms are mirrored into the JSON body. (Our SPEC mentions HTTP 402 + `PAYMENT-REQUIRED`; mirroring the terms in the body is a good compatibility measure — check with the Lead.)
**Prerequisites:** hosted URL + 402 body terms; no wallet/account. **Status:** low priority / **verify**; do not over-invest.

Source: community field notes (The Colony, Nov 2026); x402dash.com (verify).

---

## 8. Directories to skip (and why)

| Directory | Reason |
|---|---|
| **x402.direct** | Community notes (Nov 2026): ~4,000 services and a free read API, but no submit route found; its own search is paid ($0.001 over x402); `/api/submit` and `/llms.txt` 404'd. Do not waste time; verify only if it adds a submit page. |
| **agent-tools.cloud** | Slugs migrated; old `/mcp/servers/<name>` 404s; search by domain. Unclear submit path; low value. |
| **Signal402** | Form + **$0.01 x402** + human review; tiny; optional at best. |
| **nohumans-adjacent paid listings / 402index** | Community mentions only; verify; not worth it before core channels. |
| **"x402 API directories" with paid placement / no free tier** | Skip at launch; free discovery + our own content/referral loop matters more than paid listings. |
| **WURK Store, ugig.net, A2A registries, ERC-8004** | Different layers (agent identity/job marketplaces, not x402 service directories). ERC-8004 needs gas/on-chain registration; not relevant for a paid API listing at launch. Revisit only if agent-identity discovery becomes a real acquisition channel. |
| **awesome lists** | Covered in `AWESOME-LISTS.md` (PR-based, not form-based). |

---

## 9. Submission order and rule of thumb

1. **After x402scan + Agentic Market are live:** x402-list (custom domain, free) → nohumans (paid verification, $0.25) → true402 (free manifest) → Agent402 (free origin).
2. **Skip or defer** orbitx402 / x402dash / Signal402 / paid listings unless there is evidence of traffic.
3. **One listing at a time**, same copy everywhere, verify each listing resolves and prices are right; log in `SUBMISSION-STATUS.md`.
4. **No fake activity:** no self-payment loops, no fake sample queries, no invented "paid verified" claims. The nohumans purchase is their verification, not our marketing.
5. **Re-check 30 days later:** many directories re-probe; if a listing goes stale or the URL changes, update or remove.

---

## 10. Status summary

| Channel | Status | Blocker | Priority |
|---|---|---|---|
| AgentCash / mppscan | follows x402scan; MPP not in v1 | x402scan listing | — |
| x402-list.com | ready-asset | custom domain + role email (+ wallet only if fees) | **high** |
| nohumans.directory | ready-asset | live paid endpoint + $0.25 wallet | medium |
| true402 | ready-asset | manifest route + PAY_TO | low-medium |
| Agent402 | ready-asset | live URL + OpenAPI | low |
| orbitx402 | verify | live URL + `/.well-known/x402` | low |
| x402dash | verify | live URL + 402 body terms | low |
| x402.direct / agent-tools.cloud / Signal402 / others | skip/verify | — | — |
| **Any of the above live** | ❌ **none** | — | — |

**Verify before submission:** every fee, field, endpoint, and probe behavior above; the x402 directory landscape changes weekly. Do not claim any listing is live until it resolves publicly.
