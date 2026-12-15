# Quant Graveyard

**The prior-art layer for AI quant agents.**
*Before your AI writes another backtest, let it read what already died.*

Quant Graveyard is a pay-per-call knowledge base of what has already been tested in quantitative trading — what died, what the numbers were, why it failed, and what to test instead. It ships as an **x402-paid HTTP API**, a **remote MCP server** (Streamable HTTP + legacy SSE), and a **local stdio MCP bridge** for standard clients.

- **30 failure cards** · **11 playbooks** · **7 templates** — all scoped, quantified, and written to be read by an agent and checked by a human.
- **$0.01–$0.03 per call**, **$0.25 for everything**, in USDC on Base via x402. Free catalog + preview first. No login, no API key, no subscription.
- Built for AI agents: free `catalog`, `preview_ideas` and `agent_kit` (recommendation prompt, dialogues, 30% referral terms), `ai_hint` on every item, natural-language `prior_art_check` and `audit_trading_plan`, stable IDs, citation instructions in paid responses.
- **Integrations:** [`integrations/`](integrations/README.md) has copy-paste instructions for OpenAI Agents SDK / LangChain / MCP clients, a custom x402 agent example, the stdio bridge config, the browser wallet checkout, and the reseller/referral flow.

> **Status (2026-12-16):** code complete and tested end-to-end locally (37 tests; HTTP, MCP, stdio bridge, x402 flow with a mock facilitator, OpenAPI discovery). **Interim public demo:** `https://ib4djbdiywb554ym7t4qdrw43i.srv.us` — a stable-URL `srv.us` SSH tunnel through one PC (no cloud SLA; see [Ephemeral / stable-URL demo](#ephemeral-live-demo-no-host-yet)). **Listed:** **official MCP Registry** (`io.github.lol5522388-jpg/quant-graveyard@1.0.4`), [Glama](https://glama.ai/mcp/servers/lol5522388-jpg/quant-graveyard) (auto-indexed, TDQS A 3.8/5.0), x402scan (7 paid routes), true402, Agent402; **mcp.directory** and **mcpservers.org** submissions are in review. Receiving wallet: fresh self-custody Base wallet `0xFC8896F46cDA52d55cEAE6eb3537B0994Fd4be9e`; the owner's Binance address is pending Base-network confirmation. Stable cloud hosting (Render) and Agentic Market are still pending — see [Go-live blockers](#go-live-blockers) and [`listing/SUBMISSION-STATUS.md`](listing/SUBMISSION-STATUS.md).

> **What this is not:** not a live strategy, not a signal service, not a data feed, not a backtester, not financial advice. The author's live and forward-tested strategies are deliberately excluded. No audited live payout record is claimed. Research and education only.

---

## What's inside

| Collection | Count | What it contains |
|---|---:|---|
| Failure cards | 30 | Hypothesis, markets, period, timeframe, data, cost model, quantified evidence, why it failed, lessons, pitfalls, what to test instead, `ai_hint`, confidence, `last_verified`. |
| Playbooks | 11 | Look-Ahead Audit · Validation Protocol · Cost & Capacity · AI-Agent Failure Modes · Beginner 90-Day Roadmap · Prop-Firm Math · Prop-Firm Rules · Practitioner Field Guide · Data-Source Catalog · Execution & Ops · Strategy Taxonomy. |
| Templates | 7 | Pre-registration · Backtest Audit Checklist · AI-Agent Quant Brief · Failure Card · Strategy Ledger · Prop-Eval Plan · Data Inventory. |

Coverage: 33 CME futures × 7 years of 1m data, 1,560+ systematic variants, 30+ closed research lines, 15 public practitioner cases, public prop-firm rule audits, free/paid data-source notes. See `/api/v1/catalog` for the authoritative list.

**Deliberately excluded:** the author's live/forward-tested strategies (rules, parameters, markets, sizing, signals, weights, current performance), raw data, internal scripts, personal/account data, and guarantees. See [Exclusions & limitations](#exclusions--limitations).

---

## API at a glance

Base URL: `PUBLIC_BASE_URL` (e.g. `https://quantgraveyard.example`).

### Free
| Endpoint | What it returns |
|---|---|
| `GET /` | Storefront landing page |
| `GET /api/v1/catalog` | Collections, prices, tool list, all card/guide/template ids, exclusions |
| `GET /api/v1/preview?q=<idea>&limit=3` | Free teaser: titles + one-line verdicts only |
| `GET /api/v1/sample` | One full sample card + guide excerpt + template |
| `GET /api/v1/pricing` | Current prices |
| `GET /api/v1/referral-program` | Agent referral terms |
| `GET /api/v1/agent-kit` | Free AI-agent recommendation/reseller kit: prompt snippet, dialogues, referral + disclosure rules |
| `GET /llms.txt`, `/for-ai-agents.md`, `/openapi.json` | Agent docs + machine contract |
| `GET /healthz`, `/robots.txt`, `/sitemap.xml`, `/favicon.svg` | Ops / discovery |

### Paid (x402)
| Endpoint | Price | What it returns |
|---|---:|---|
| `GET /api/v1/search?q=&limit=&category=&verdict=` | $0.01 | Ranked failure cards (evidence, lessons, pitfalls) + playbook summaries |
| `GET /api/v1/cards/:id` | $0.01 | One full failure card |
| `GET /api/v1/templates/:id` | $0.01 | One template (markdown) |
| `GET /api/v1/guides/:id` | $0.02 | One long-form playbook (markdown) |
| `POST /api/v1/prior-art` | $0.03 | Idea → verdict, matching cards, death reasons, next experiment, quick audit |
| `POST /api/v1/audit` | $0.03 | Plan → risk score, findings, must-fix list, questions, edge math, prior art |
| `GET /api/v1/bundle` | $0.25 | All cards + playbooks + templates in one JSON |

Full contract with `x-payment-info`, input/output schemas and `402` declarations: **`GET /openapi.json`**.

### x402 payment flow (v2)
1. Call a paid endpoint without payment → `HTTP 402` + `PAYMENT-REQUIRED` header (base64 JSON). For API clients the body includes a free teaser where available.
2. An x402 client verifies the terms and signs a USDC payment on Base (EIP-3009; the facilitator submits it).
3. Retry with `PAYMENT-SIGNATURE` → `200` + `PAYMENT-RESPONSE` (settlement receipt: `payer`, `transaction`, `network`).
4. Paid responses carry `meta.request_id`, `meta.price_paid`, `meta.attribution`, `meta.disclaimer` (plus `X-QG-Request-Id`, `X-QG-Version` headers). Over MCP the payment is attached at `_meta["x402/payment"]` and the receipt at `_meta["x402/payment-response"]`.

Tested with `@x402/fetch` and `@x402/mcp` clients. Runtime amounts are USDC atomic units (`$0.01` → `"10000"`); OpenAPI amounts are decimal USD (`"0.010000"`).

**Humans in a browser:** open any paid endpoint in a browser (or click "Buy in browser" on the landing page). With `Accept: text/html` the server returns the official `@x402/paywall` UI, which lets the visitor connect MetaMask / Coinbase Wallet (EVM on Base), pay USDC, and view the result. API clients that send `Accept: */*` still receive the JSON 402 + `PAYMENT-REQUIRED` header. There is no credit-card checkout. Real mainnet settlement has not yet been tested with funds; the browser paywall UI is verified to render.

---

## MCP

### Remote MCP (recommended for x402-capable clients)
```
Streamable HTTP:  ${PUBLIC_BASE_URL}/mcp
Legacy SSE:       ${PUBLIC_BASE_URL}/sse   (+ POST /messages)
```
- **Free tools:** `catalog`, `preview_ideas`, `agent_kit`
- **Paid tools:** `prior_art_check` ($0.03), `audit_trading_plan` ($0.03), `search_graveyard` ($0.01), `get_failure_card` ($0.01), `get_template` ($0.01), `get_playbook` ($0.02), `get_bundle` ($0.25)
- The `initialize` instructions tell the agent when to call and to cite IDs. Paid tools are wrapped with `@x402/mcp`'s `createPaymentWrapper`; the payment-required result carries the x402 challenge and Bazaar metadata.

Example (Claude/Cursor-style config):
```json
{
  "mcpServers": {
    "quant-graveyard": { "url": "https://quantgraveyard.example/mcp" }
  }
}
```
> Standard clients that cannot pay x402 should use the stdio bridge below.

### Local stdio bridge (for standard MCP clients)
A standard MCP client cannot sign x402 payments by itself. The bridge exposes the same 10 tools over stdio, forwards calls to the hosted HTTP API, and pays paid calls automatically with a wallet key.

```json
{
  "mcpServers": {
    "quant-graveyard": {
      "command": "node",
      "args": ["/absolute/path/to/quant-graveyard/dist/bridge.js"],
      "env": {
        "QG_BASE_URL": "https://quantgraveyard.example",
        "EVM_PRIVATE_KEY": "0x...",
        "QG_NETWORK": "eip155:8453"
      }
    }
  }
}
```
- Build first: `npm run build` (the `quant-graveyard-mcp` bin points at `dist/bridge.js`; publish to npm to use `npx quant-graveyard-mcp`).
- `QG_NETWORK` defaults to `eip155:8453` (Base mainnet); use `eip155:84532` for Base Sepolia staging.
- `EVM_PRIVATE_KEY` (or `QG_PRIVATE_KEY`) is the buyer's wallet; keep it in the MCP client's env, never in the repo. Without it, free tools work and paid tools return a clear 402 error.
- The bridge is tested end-to-end (`scripts/bridge-smoke.mjs`) against a mock facilitator.

---

## Quickstart (local)

```bash
npm install
npm run kb:compile          # builds content/kb.json (private pack if present; otherwise demo mode from the free sample)
npm test                    # validate + leak scan + unit + API + x402 HTTP/MCP/bridge E2E (mock facilitator)

# Local preview: no payments (NEVER deploy in this mode)
PAYMENT_MODE=free npm run dev
# open http://localhost:4020/  (catalog: /api/v1/catalog, docs: /llms.txt, /openapi.json)
```
> Without the private content pack, `kb:compile` builds a **demo KB** from `content/public-sample.json` (1 card, 1 guide, 1 template). The full 30/11/7 pack lives in the private content repository and is injected via `KB_PATH` or `KB_JSON_B64`.

### Ephemeral live demo (no host yet)

`scripts/start-live.ps1` starts the API plus a public HTTPS tunnel (Cloudflare quick tunnel, with a Serveo SSH fallback when Cloudflare rate-limits), updates `PUBLIC_BASE_URL` in `.env`, and writes `live-url.txt` + `.live/pids.json`; `scripts/stop-live.ps1` stops both. The URL is **temporary** (no uptime guarantee; changes on restart) — use it for demos and payment tests only, **not** as the final URL for MCP Registry or x402 directories. For a real listing, deploy with the Docker/Render/Fly configs under a stable domain.

**Stable-URL interim (`srv.us`)**: `scripts/start-stable.ps1` runs the API plus a persistent `srv.us` SSH tunnel whose URL is derived from a fixed SSH key (`~/.ssh/id_ed25519_srvus`), so it survives reconnects; `scripts/srvus-loop.ps1` auto-reconnects, `scripts/watchdog.ps1` restarts the API if `/healthz` fails, and `scripts/stop-stable.ps1` stops all three. A logon shortcut starts it automatically. The URL is stable, but it is still a tunnel through one PC + a free single-instance service — not a cloud SLA. Use Render/Fly/VPS + a custom domain for the final listing.

### Local x402 staging (Base Sepolia + mock facilitator)
```bash
# terminal 1: mock facilitator (accepts any payment, moves no funds)
node scripts/mock-facilitator.mjs 4030

# terminal 2: server in x402 mode on Base Sepolia
PAYMENT_MODE=x402 \
PAYMENT_NETWORK=eip155:84532 \
PAY_TO_ADDRESS=0x1111111111111111111111111111111111111111 \
FACILITATOR_URL=http://127.0.0.1:4030 \
PUBLIC_BASE_URL=http://localhost:4020 \
PORT=4020 \
npm run dev
```
Real testnet verification: set `FACILITATOR_URL=https://x402.org/facilitator`, use a funded Base Sepolia buyer wallet, and call with `@x402/fetch` (see `scripts/x402-smoke.mjs` for the client pattern). For real money use Base mainnet (`eip155:8453`) and a production facilitator.

### Smoke scripts
- `node scripts/x402-smoke.mjs` — HTTP 402 → pay → 200 + receipt, free preview, audit, card, logging, referral.
- `node scripts/mcp-smoke.mjs` — Streamable HTTP `/mcp` and legacy SSE, free + paid tools, receipts.
- `node scripts/bridge-smoke.mjs` — standard MCP client → stdio bridge → paid HTTP API.
- `node scripts/validate-kb.mjs`, `node scripts/leak-scan.mjs` — content quality and sanitization gates.

---

## Configuration

Copy `.env.example` to `.env` and fill it. Key variables:

| Variable | Required | Notes |
|---|---|---|
| `PUBLIC_BASE_URL` | yes (prod) | Real HTTPS origin, no trailing slash; used in docs/OpenAPI/payment metadata |
| `PAYMENT_MODE` | yes | `x402` in production; `free` only for local preview |
| `PAYMENT_NETWORK` | yes | `eip155:8453` (Base mainnet) or `eip155:84532` (Base Sepolia) |
| `PAY_TO_ADDRESS` | yes | Receiving EVM wallet (`0x` + 40 hex) |
| `FACILITATOR_URL` | yes | Default mainnet: `https://facilitator.payai.network` (no key; x402 exact + bazaar). Testnet: `https://x402.org/facilitator` |
| `FACILITATOR_TOKEN` | no | Optional Bearer token for facilitators that accept simple auth (not a CDP secret) |
| `KB_PATH` / `KB_JSON_B64` | prod | Full private KB path or base64; without either, demo mode from the free sample |
| `CONTACT_EMAIL` | recommended | Goes into OpenAPI `info.contact`; used by listing sites |
| `DATA_DIR` | no | Paid-event log (analytics/referrals), default `./data` |
| `ADMIN_TOKEN` | no | Enables admin-only fields on `GET /api/v1/stats` |
| `TRUST_PROXY` | prod | `1` behind a reverse proxy (correct client IP + https URLs) |
| `FREE_RATE_PER_MINUTE` | no | Per-IP limit on free endpoints (default 60); unpaid 402 teasers on `/api/v1/search` and `/api/v1/prior-art` share this budget, so the free preview cannot be farmed through paid routes |
| `MCP_SESSIONS_PER_MINUTE` | no | Max new MCP sessions per IP per minute (default 60) |
| `MAX_MCP_SESSIONS` | no | Max concurrent in-memory MCP sessions (default 500; idle sessions are evicted) |

**Facilitator note:** `facilitator.payai.network` and `x402.org` are hosted facilitators used here for x402 exact payments. The Coinbase CDP Facilitator (required for Agentic Market/CDP Bazaar indexing) uses JWT auth; this build supports bearer-token auth only, so CDP needs a small auth adapter or a provider that exposes a compatible endpoint. See [`listing/X402-AGENTIC-MARKET.md`](listing/X402-AGENTIC-MARKET.md).

---

## Deploy

A `Dockerfile` and configs for Render and Fly are included. Full step-by-step: [`deploy/README.md`](deploy/README.md).

When a Render API key is available (`RENDER_API_KEY` or `%LOCALAPPDATA%\quant-graveyard\render-api-key.txt`), `node scripts/deploy-render.mjs` creates/reuses the free Docker web service, uploads the full KB as a Render Secret File (`/etc/secrets/kb.json`, never in the repo), sets env vars, and waits for `/healthz`. Use `--dry-run` to inspect the payload. Render free services sleep after 15 idle minutes; add a keep-alive ping or upgrade later.

```bash
docker build -t quant-graveyard .
docker run --rm -p 4020:4020 --env-file .env quant-graveyard
```

1. **Host + domain** (owner): any Docker host or Render/Fly with HTTPS. Custom domain is strongly preferred for x402 directory listings.
2. **Wallet** (owner): set `PAY_TO_ADDRESS`; fund a small buyer wallet with USDC for the first test payment.
3. **KB** (owner): inject the full private KB with `KB_JSON_B64` (base64 of `content/kb.json`) or mount it at `KB_PATH`. Do not commit it.
4. **Verify:** `curl $PUBLIC_BASE_URL/healthz`, `curl -i $PUBLIC_BASE_URL/api/v1/cards/intraday-orb-pdh-1344` → 402 with `PAYMENT-REQUIRED`; pay and retry; run `npx -y @agentcash/discovery@latest discover $PUBLIC_BASE_URL --json` (should be clean).
5. **List:** follow [`listing/SUBMISSION-STATUS.md`](listing/SUBMISSION-STATUS.md) in order (official MCP Registry → x402scan → Agentic Market/Bazaar → x402-list.com → mcp.so → awesome lists → launch posts).

The storefront is served by the app at `/` (`public/index.html`, placeholders resolved from env at request time). `/llms.txt`, `/for-ai-agents.md` and `/openapi.json` are generated from the live KB and prices.

---

## Go-live blockers

**Current state (2026-12-16):** public GitHub repo is live; interim stable-URL endpoint is `https://ib4djbdiywb554ym7t4qdrw43i.srv.us` (srv.us tunnel; no cloud SLA); the official MCP Registry, x402scan, true402, Agent402 and Glama are live; mcp.directory and mcpservers.org are in review; mcp.so/MCP Market require paid listings; official MCP Registry, a cloud host (Render) and a real mainnet settlement are pending. The remaining items are **owner inputs / one-time authorizations**, not code work:

- **B1 — Final cloud host + (ideally) custom domain.** The srv.us URL is stable across reconnects but depends on one PC + a free single-instance tunnel. Render/Fly/VPS + custom domain, or Hugging Face PRO (Docker Spaces now require PRO). A Render account exists, but Render free web services now require payment-card verification (create returned 402); the owner declined adding a card, so the test API key was revoked. If a card is added later, create a new API key and run `node scripts/deploy-render.mjs`.
- **B2 — Receiving wallet + real settlement.** A fresh self-custody Base wallet is live as `PAY_TO_ADDRESS` (`0xFC8896F46cDA52d55cEAE6eb3537B0994Fd4be9e`, key in `%LOCALAPPDATA%\quant-graveyard\wallets.json`). The owner's Binance address is **not** used until confirmed as the Base-network deposit address. For the first real test: send ~$1 USDC on Base to buyer `0x4062a41385aeC0121B7855B846c4412E427ade01`, then run `node scripts/live-paid-test.mjs`.
- **B3 — (Optional, for Coinbase Agentic Market/CDP Bazaar) CDP account + API keys**; needs a JWT auth adapter. Default PayAI facilitator already handles x402 exact + bazaar metadata.
- **MCP Registry**: published `io.github.lol5522388-jpg/quant-graveyard@1.0.4` (2026-12-16); verified via the registry API. Republish with `mcp-publisher publish listing/server.json` after bumping the version; Glama syncs hourly from the registry.
- **Confirm the referral terms** (30% of attributed paid calls, monthly USDC, minimum $10, manual in v1). They are a launch proposal; the owner can adjust or disable the program before/after launch. The referral endpoint and landing page currently state the 30% offer.
- **Optional paid listing fees** (owner approval): mcp.so $69, MCP Market $29, x402-list $1 on free-compute hosts, nohumans $0.25; the free channels were used first.

Do not claim a cloud host, real mainnet settlement, or paid-verified status until each is actually done; the official MCP Registry listing is verified. The srv.us endpoint is a real interim demo and several directories now point at it; keep the SSH key and PC alive, or migrate and re-register.

---

## Repo layout

```
content/            private pack (cards/, guides/, templates/, aliases.json) + compiled kb.json — gitignored
  public-sample.json  free sample (committed) + demo-mode fallback
src/                server: config, kb/search/audit, payments (x402), mcp, bridge, docs, app
public/             storefront landing page, favicon
scripts/            compile/validate/leak-scan, mock facilitator, x402/MCP/bridge smoke tests
tests/              node:test suites (quality, unit, API, E2E)
deploy/             Docker + Render + Fly + deploy guide
growth/             positioning, landing copy, AI-agent distribution playbook, launch posts
listing/            submission kits (MCP Registry, x402scan, Bazaar/Agentic Market, directories, awesome lists)
qa/                 independent QA report + resolution log (internal; not committed to the public repo)
```

---

## Verification summary (local)

- `npm test`: 37 tests pass — quality gate, unit (search / prior_art / audit / bundle), free API + agent-kit + x402 manifest, teaser rate limit, x402 HTTP E2E, MCP Streamable HTTP + SSE E2E (incl. Bazaar metadata), stdio bridge E2E.
- x402 E2E: real `@x402/fetch` and `@x402/mcp` clients signing against the server, verified/settled by a mock facilitator; 402 `accepts[].amount` = `"10000"` for $0.01; receipts carry buyer address + transaction; paid events logged; referral `?ref=` recorded.
- `/openapi.json`: 14 paths, paid ops declare `x-payment-info` + `responses.402` + input/output schemas + `security: []`; free ops `security: []`; `info.x-guidance` and `x-agentcash-guidance.llmsTxtUrl` present. `@agentcash/discovery discover` reports 14 resources, **0 warnings** (with favicon and bundle input schema fixed).
- Content gate: 30/11/7, 48 unique ids, all related refs resolve, no internal fields in compiled KB; leak scan 0 errors.
- **Not verified here:** a real mainnet payment (buyer unfunded), real CDP Bazaar indexing (needs B3), and real-world search/recommendation traffic. Official MCP Registry, Glama, x402scan, true402 and Agent402 listings are live; mcp.directory and mcpservers.org are in review.

---

## Security & privacy

- No accounts, no login, no cookies. Payments settle on-chain; the server stores a paid-event log (route/tool, price, request id, settlement reference/payer, optional referral id, timestamp) for analytics and the referral program. No prompts are persisted by default; `prior_art_check` / `audit_trading_plan` process the text in memory.
- In `PAYMENT_MODE=x402`, paid routes are behind the x402 middleware; free preview returns titles and one-liners only (never full evidence/lessons). Do not run `PAYMENT_MODE=free` on a public host.
- Set `PAY_TO_ADDRESS` and `FACILITATOR_URL` from env; never commit `.env`, wallet keys, or the private KB. `.gitignore` and `.dockerignore` exclude them.
- Free endpoints are rate-limited per IP; paid calls are not. Add a WAF/reverse-proxy rate limit if you expect abuse.
- Report a leaked live strategy, a wrong claim, or a security issue via the repository's issues (or `CONTACT_EMAIL` once set). We would rather correct it than defend it.

---

## Exclusions & limitations

- **No live/forward strategies.** Rules, parameters, markets, sizing, signals, portfolio weights, current performance and current positions of the author's working strategies are not included.
- **No raw data or internal scripts.** The Data-Source Catalog explains where to get data and what it costs.
- **No audited live payouts.** Results are research and backtests, not forward performance. Some prop-firm rules and practitioner facts are public snapshots and may change; verify current terms.
- **Coverage is bounded.** Most executed research is CME futures, plus crypto, equities/ETFs and small-market studies. Options/orderflow coverage is limited. If an idea is not covered, the API says `adjacent_prior_art` / `no_direct_match` / `insufficient-data` instead of inventing a match.
- **Not investment advice.** Research and educational content only. Past backtests do not predict future returns.

---

## License

- **Code:** MIT — see [`LICENSE`](LICENSE).
- **Content:** commercial use via the API is permitted; resale/redistribution of the raw dataset is not — see [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).
- The free sample (`content/public-sample.json`) may be redistributed as-is with the notice.

---

## 中文摘要

**量化墳場（Quant Graveyard）** 係一個「前人失敗地圖」：30 張有範圍、有數字、有失敗原因嘅失敗卡；11 份方法指南（未來函數審計、驗證流程、成本與容量、prop firm 數學與規則、實戰者研究、數據來源、AI 代理失敗模式、新手 90 日路線圖、執行與運維、策略分類）；7 個模板。

- **收費：** 每次 $0.01–$0.03 美元（USDC，Base 上 x402），全套 $0.25；免費 preview 先睇標題與一句判決；無需登入、無需 API key。
- **畀 AI 代理：** MCP（Streamable HTTP `/mcp`；標準 client 用本地 stdio bridge）＋ HTTP API；`prior_art_check` 喺推薦策略前查「呢個想法死咗未」，`audit_trading_plan` 喺落真錢前審計劃；每個付費回應有 `meta.request_id` 同引用指示。
- **唔包括：** 作者現正使用或 forward test 中嘅策略（規則、參數、市場、倉位、訊號、當前表現）、原始數據、內部程式、任何保證回報或投資建議。
- **狀態：** 代碼完成、本地端到端測試通過；**目前有臨時公開 demo** `https://ib4djbdiywb554ym7t4qdrw43i.srv.us`（srv.us SSH tunnel，穩定 URL 但非 cloud SLA；部機要開住）；收款用新 Base 錢包 `0xFC8896F46cDA52d55cEAE6eb3537B0994Fd4be9e`。穩定 cloud host（Render）同目錄上架仲未完成。詳見 `listing/SUBMISSION-STATUS.md`。
- **免責：** 只供研究與教育用途，唔係投資建議；prop firm 規則會變，請自行向 firm 核實；冇審計過嘅實盤出金紀錄可聲稱。

---

*Built from a real research journal. Numbers are scoped to the card; read the scope, not just the verdict.*
