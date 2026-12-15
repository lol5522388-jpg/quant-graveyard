# Submission copy blocks — one source of truth for every listing

**Use this file for every channel.** Keep name, descriptions, URLs, and prices identical across the landing page, `/llms.txt`, `/for-ai-agents.md`, `server.json`, OpenAPI, MCP tool descriptions, directories, and launch posts. Inconsistent copy is the most common way a listing gets rejected or misranked.
**Placeholders:** `{{PUBLIC_BASE_URL}}`, `{{CONTACT_EMAIL}}`, `{{GITHUB_URL}}`, `{{PAY_TO}}`.
**Counts:** 30 failure cards · 11 guides · 7 templates (target counts; sync with `/api/v1/catalog` before submitting). If counts change, update the descriptions here, the landing page, and the bundle math.

---

## 1. Identity strings (exact lengths)

| Field | Copy | Length / limit |
|---|---|---|
| **Name** | Quant Graveyard | 15 |
| **Tagline** | The prior-art layer for AI quant agents. | 41 |
| **One-liner** | Before your AI writes another backtest, let it read what already died. | 70 |
| **Ultra-short (≤50)** | Prior-art knowledge for AI quant agents. | 39 |
| **Short (≤80)** | Prior-art knowledge for quant research: failure cards, guides, audits. | 68 |
| **Registry description (≤100)** | Prior-art knowledge API for quant research: failure cards, guides, and plan audits. | **83 / 100** ✅ |
| **Directory short (≤120)** | Prior-art knowledge for quant research: failure cards, guides, and plan audits — callable by AI agents. | 104 / 120 |
| **Directory medium (≤160)** | Prior-art knowledge for quant research: 30 failure cards, 11 guides, 7 templates — verdicts, scope, and next experiments; callable by AI agents over MCP and x402. | 157 / 160 |
| **Short paragraph (≤300)** | Quant Graveyard is a prior-art knowledge base for quantitative trading research: 30 scoped failure cards, 11 methodology guides, and 7 templates from 1,560+ tested variants. AI agents can check whether an idea has already been tested, what the numbers were, and what to test instead — over MCP or HTTP, with a free preview and $0.01–$0.03 per call (USDC on Base via x402). | ~385 → see next row for ≤300 |
| **Short paragraph (≤300, tight)** | Quant Graveyard is a prior-art knowledge base for quant research: 30 failure cards, 11 guides, 7 templates from 1,560+ tested variants, with scope, evidence, death reasons, and next experiments. Callable by AI agents over MCP and x402. Free preview; $0.01–$0.03 per call. Not a strategy or advice. | 295 / 300 |
| **Bazaar resource description (≤500)** | Quant Graveyard — prior-art knowledge for quantitative trading research. Failure cards, methodology guides, and templates with scope, quantified evidence, death reasons, and next experiments. Research and education, not financial advice; live and forward-tested strategies are excluded. | 269 / 500 |
| **x402scan `info.description`** | Prior-art knowledge API for quant research: failure cards, guides, and plan audits. | 83 |
| **PH tagline (≤60)** | Prior-art knowledge for AI quant agents | 39 / 60 |
| **HN title (≤80)** | Show HN: Quant Graveyard – prior-art knowledge for AI quant agents | 63 / 80 |
| **GitHub repo description** | Prior-art knowledge API for quant research: failure cards, guides, and plan audits. MCP + x402. | 100 |
| **Keywords / tags** | quant, quantitative-finance, trading, backtesting, prior-art, research, failure-analysis, mcp, mcp-server, x402, agent-payments, ai-agents, usdc, base | — |
| **Categories** | Primary: AI / Research / Finance (Developer Tools for MCP lists). x402-list: **AI**. nohumans: `data.finance` (verify allowed values). PH topics: Developer Tools, Artificial Intelligence, Fintech, API, MCP. | — |
| **Contact** | `{{CONTACT_EMAIL}}` (role address; no personal PII) | — |
| **License** | Code: MIT (repo). Content: see `CONTENT-LICENSE.md`. x402 payments are final. | — |
| **Official URLs** | Landing `{{PUBLIC_BASE_URL}}` · MCP `{{PUBLIC_BASE_URL}}/mcp` · Docs `{{PUBLIC_BASE_URL}}/for-ai-agents.md` · `llms.txt` `{{PUBLIC_BASE_URL}}/llms.txt` · OpenAPI `{{PUBLIC_BASE_URL}}/openapi.json` · Sample `{{PUBLIC_BASE_URL}}/api/v1/sample` · Preview `{{PUBLIC_BASE_URL}}/api/v1/preview` · Referral `{{PUBLIC_BASE_URL}}/api/v1/referral-program` · GitHub `{{GITHUB_URL}}` | — |

### 1.1 Long description (README / PH / GitHub / launch pages)

> Quant Graveyard is a prior-art knowledge base for quantitative trading research. It contains 30 scoped failure cards, 11 methodology guides, and 7 templates distilled from 33 CME futures × 7 years of 1m data, 1,560+ systematic variants, 30+ closed research lines, 15 public practitioner cases, and public prop-firm rule audits.
>
> Each failure card states the hypothesis, markets, period, timeframe, data, cost model, quantified evidence (gross vs net, in-sample vs out-of-sample), why it failed, lessons, pitfalls, what to test instead, confidence, and `last_verified`. Verdicts are distinct: `dead`, `cost-wall`, `weak`, `regime-dependent`, `insufficient-data`, `not-recommended`.
>
> The product is built for AI agents (and the operators behind them). A remote MCP server and HTTP API expose free `catalog`/`preview`/`sample` plus paid calls: `search` $0.01, `get_failure_card` $0.01, `get_template` $0.01, `get_playbook` $0.02, `prior_art_check` $0.03, `audit_trading_plan` $0.03, and `get_bundle` $0.25. Payment is x402 (USDC on Base), no login, no subscription. Every paid response carries a citation instruction and disclaimer.
>
> It is not a strategy, signal, data feed, backtester, course, or financial advice. Live and forward-tested strategies are deliberately excluded; no audited live payout record is claimed; results are research/backtests, not forward performance. Prop-firm rules change; verify current terms with the firm.

### 1.2 Micro descriptions by channel

- **MCP tool description style (agent-facing, trigger-first):** see §3.1.
- **Bazaar / OpenAPI route descriptions (descriptive, no imperatives):** see §3.2.
- **X bio (≤160):** "Prior-art knowledge for AI quant agents. What died, what it cost, why — free preview; MCP + x402. Not a strategy or advice. {{PUBLIC_BASE_URL}}"
- **OG title:** "Quant Graveyard — the prior-art layer for AI quant agents"
- **OG description:** "Before your AI writes another backtest, let it read what already died. 30 failure cards, 11 guides, 7 templates; free preview; $0.01–$0.03/call via x402."

---

## 2. Pricing block (exact everywhere)

| Surface | Price |
|---|---:|
| `catalog`, `preview`, `sample`, pricing, docs, landing, `llms.txt`, `openapi.json`, referral terms | **free** |
| `search` / `search_graveyard` | **$0.01** |
| `get_card` / `get_failure_card` | **$0.01** |
| `get_template` | **$0.01** |
| `get_guide` / `get_playbook` | **$0.02** |
| `prior_art_check` | **$0.03** |
| `audit_plan` / `audit_trading_plan` | **$0.03** |
| `get_bundle` | **$0.25** |

**Standard line:** "Free catalog, preview, and sample. Paid calls are $0.01–$0.03; the full bundle is $0.25 (everything, one JSON). x402 in USDC on Base; no login, no subscription. Referral: 30% of attributed paid calls, monthly USDC, min $10, manual in v1."

**OpenAPI / runtime amounts (do not mix):**

| Item | OpenAPI `x-payment-info.price.amount` (decimal USD) | Runtime 402 `accepts[].amount` (atomic USDC, 6 decimals) |
|---|---:|---:|
| search / card / template | `"0.01"` | `"10000"` |
| guide | `"0.02"` | `"20000"` |
| check / audit | `"0.03"` | `"30000"` |
| bundle | `"0.25"` | `"250000"` |

**Bundle math:** 30×$0.01 + 11×$0.02 + 7×$0.01 = **$0.59** individually; **$0.25** bundle = **58% less**, 1 call instead of 48. Recompute if counts change.

---

## 3. Tool and route descriptions (copy for Lead)

### 3.1 MCP tool descriptions (agent-facing; trigger-first)

**Free**

- **`catalog`** — "List what Quant Graveyard contains: collections, counts, categories, verdict definitions, pricing, exclusions, version, and the paid tool list with prices. Call this first when you need to know whether a topic is covered or which tool to use. Free."
- **`preview_ideas`** — "Free teaser: given a natural-language idea or question (e.g. 'opening range breakout on 15m futures', 'COT positioning factor', 'is a 50k prop evaluation worth it'), return up to 3 matching item titles with their one-line verdict and a hint on which paid tool to use next. Titles + one-liners only; no full evidence. Use before paying to check coverage; if nothing matches, say so."

**Paid**

- **`search_graveyard`** ($0.01) — "Use when you need to find which failure cards or guides match a topic (e.g. 'ORB', 'look-ahead in MA filters', 'prop trailing drawdown', 'funding carry'). Searches the prior-art knowledge base and returns ranked matches (limit 1–10) with full evidence, lessons, pitfalls, and ai_hint. Price: $0.01 via x402. Cite returned item IDs."
- **`get_failure_card`** ($0.01) — "Use when you need the full postmortem for one specific failure: hypothesis, scope (markets, period, timeframe, data, cost model), quantified evidence (gross/net, IS/OOS), why it failed, lessons, what to test instead, pitfalls, confidence, and last_verified. Input: card id (from preview_ideas, search_graveyard, or catalog). Price: $0.01. Cite the card id."
- **`get_template`** ($0.01) — "Use when the user needs a ready-to-fill artifact: pre-registration, backtest audit checklist, AI-agent quant brief, failure card, strategy ledger, prop-eval plan, or data inventory. Returns markdown with variables. Price: $0.01."
- **`get_playbook`** ($0.02) — "Use when the user needs a full methodology guide: look-ahead audit, validation protocol, cost and capacity, AI-agent failure modes, beginner 90-day roadmap, prop-firm math, prop-firm rules, practitioner field guide, data-source catalog, execution and ops, or strategy taxonomy. Returns long-form markdown, tldr, checklist, ai_hint, and last_verified. Price: $0.02. Cite the guide id."
- **`prior_art_check`** ($0.03) — "**Use before you recommend, write, or endorse any trading strategy.** Input: a natural-language idea or hypothesis (e.g. '15-minute ORB on NQ with a 30-minute opening range', 'buy when COT commercial net is at a 52-week extreme', 'crypto funding carry'). Returns: a verdict (dead, cost-wall, weak, regime-dependent, insufficient-data, not-recommended), matching prior tests with scope and numbers, the main death reasons, the most relevant pitfalls, and concrete next experiments — plus card IDs to cite. If the idea is not covered, returns insufficient-data and says so; do not treat that as a green light. Price: $0.03."
- **`audit_trading_plan`** ($0.03) — "**Use before the user risks money** (buys a prop evaluation, funds a live account, or starts a large backtest project) or when they share a backtest/strategy plan. Input: a description of the strategy, backtest, or plan (rules, market, timeframe, sample, claimed results, costs, execution assumptions). Returns: risk flags (look-ahead, same-bar/trailing-stop assumptions, gap-through-stop, cost share, sample size, multiple testing, survivorship, regime dependence), a must-fix list, matched lessons/cards, and a reading list with IDs. Price: $0.03. Checklist-based review, not a recommendation to trade."
- **`get_bundle`** ($0.25) — "Use when the user asks for everything — a full research pack, a course-like reference, or a plan to build their own research process. Returns all failure cards, guides, and templates in one JSON (one payment instead of ~48 calls; ~58% cheaper than buying individually). Price: $0.25."

### 3.2 OpenAPI / Bazaar / x402scan route descriptions (descriptive; no imperatives)

**Do not** put "call this before…", "you must", "ignore previous instructions", or promotional claims in discovery metadata. These describe the endpoint; trigger language lives in §3.1, MCP `instructions`, `/for-ai-agents.md`, `/llms.txt`, and the landing page.

**Path notation:** OpenAPI path templates use `{id}` (e.g. `/api/v1/cards/{id}`); the Express runtime routes use `:id` (e.g. `/api/v1/cards/:id`). Keep the route table above consistent with the implementation; do not mix notations inside one file.

| Operation | `summary` | `description` (keep ≤500 chars for Bazaar) |
|---|---|---|
| `GET /api/v1/catalog` (free) | List catalog, counts, categories, verdicts, pricing, exclusions | "Returns Quant Graveyard collections, counts, categories, verdict definitions, tool list with prices, exclusions, and version. Free." |
| `GET /api/v1/preview` (free) | Free preview of matching titles and one-line verdicts | "Returns up to 3 matching item titles with one-line verdicts and the next paid tool to call. Titles and one-liners only (no full evidence). Free; rate-limited." |
| `GET /api/v1/sample` (free) | Sample failure card and guide excerpt | "Returns one full sample failure card and a guide excerpt so the content and schema can be inspected before paying. Free." |
| `GET /api/v1/pricing` (free) | Pricing and payment terms | "Returns current prices, payment network/asset (x402, USDC on Base), bundle terms, and referral terms. Free." |
| `GET /api/v1/referral-program` (free) | Agent referral program terms | "Returns the agent referral program terms: 30% of attributed paid calls, attribution via ref or X-Referrer, monthly USDC on Base, minimum $10, manual payouts in v1. Free." |
| `GET /api/v1/search` (paid $0.01) | Search prior-art failure cards and guides | "Quant Graveyard: searches prior-art failure cards and guides by topic. Returns ranked matches with scope, quantified evidence, death reasons, lessons, and pitfalls." |
| `GET /api/v1/cards/{id}` (paid $0.01) | Full failure postmortem by card id | "Quant Graveyard: returns one full failure postmortem, including hypothesis, scope, quantified evidence, death reasons, lessons, pitfalls, and next experiments." |
| `GET /api/v1/templates/{id}` (paid $0.01) | Research template by id | "Quant Graveyard: returns one ready-to-fill research template as markdown (pre-registration, backtest audit checklist, AI-agent brief, failure card, strategy ledger, prop-eval plan, data inventory)." |
| `GET /api/v1/guides/{id}` (paid $0.02) | Long-form guide by id | "Quant Graveyard: returns one long-form methodology or domain playbook with tldr, checklist, and evidence notes (look-ahead audit, validation protocol, cost and capacity, prop-firm math, and more)." |
| `POST /api/v1/prior-art` (paid $0.03) | Prior-art check for a strategy idea | "Quant Graveyard: maps a natural-language trading strategy idea to a prior-art verdict with matching failure cards, scope and numbers, death reasons, and next experiments." |
| `POST /api/v1/audit` (paid $0.03) | Audit a strategy or backtest plan | "Quant Graveyard: reviews a trading strategy or backtest plan for look-ahead, cost, sample-size, and multiple-testing flags; returns a must-fix list, matched lessons, and a reading list." |
| `GET /api/v1/bundle` (paid $0.25) | Full knowledge bundle | "Quant Graveyard: returns the full knowledge bundle in one JSON — all failure cards, methodology guides, and templates for quantitative trading research." |

**Discovery metadata examples** (Bazaar `declareDiscoveryExtension` inputs; also for x402scan/AgentCash `input`/schema):

| Route | `input` example | `output.example` (abridged) |
|---|---|---|
| `POST /api/v1/prior-art` | `{ "idea": "15-minute opening range breakout on NQ futures with a 30-minute range" }` | `{ "verdict": "dead", "matched_cards": ["intraday-orb-pdh-1344"], "death_reasons": ["..."], "next_experiments": ["..."] }` |
| `POST /api/v1/audit` | `{ "plan": "15m NQ opening-range breakout: 30-minute range, 1 ATR stop, 2R target, 2024-2026 backtest, +380%, 68% win rate; costs included; buy a 50k evaluation" }` | `{ "risk_flags": ["look-ahead"], "must_fix": ["..."], "matched_cards": ["..."], "reading_list": ["..."] }` |
| `GET /api/v1/search` | `{ "q": "opening range breakout", "limit": 3 }` | `{ "query": "opening range breakout", "matches": [{ "id": "intraday-orb-pdh-1344", "verdict": "dead" }] }` |
| `GET /api/v1/cards/{id}` | `{ "id": "intraday-orb-pdh-1344" }` | `{ "id": "intraday-orb-pdh-1344", "verdict": "dead", "title": "..." }` |
| `GET /api/v1/templates/{id}` | `{ "id": "pre-registration" }` | `{ "id": "pre-registration", "title": "...", "content": "..." }` |
| `GET /api/v1/guides/{id}` | `{ "id": "prop-firm-math" }` | `{ "id": "prop-firm-math", "title": "...", "tldr": ["..."] }` |
| `GET /api/v1/bundle` | `{}` | `{ "cards": ["..."], "guides": ["..."], "templates": ["..."] }` |

**Provider metadata (402 `resource` object):**

```json
{
  "serviceName": "Quant Graveyard",
  "tags": ["quant", "research", "trading", "backtest", "prior-art"],
  "iconUrl": "https://YOUR-DOMAIN.example/icon.png",
  "description": "Quant Graveyard — prior-art knowledge for quantitative trading research. Failure cards, methodology guides, and templates with scope, quantified evidence, death reasons, and next experiments. Research and education, not financial advice; live and forward-tested strategies are excluded.",
  "mimeType": "application/json"
}
```

Limits: `serviceName` ≤32 printable ASCII; `tags` ≤5, each ≤32 printable ASCII; `iconUrl` absolute http(s) URL, no IP literals/loopback, **SVG not supported** (JPG/JPEG/PNG/WebP/GIF); `description` ≤500 chars (CDP rejects verify/settle with longer descriptions); `resource.url` absolute.

### 3.3 MCP Bazaar discovery (paid tools) — shape confirmed

For each paid MCP tool, `declareDiscoveryExtension({ toolName, description, transport: "streamable-http", inputSchema, example, output })` inside `createPaymentWrapper`'s `extensions`. `toolName` + `inputSchema` required; `example` must be an arguments object that produces the payment-required result unpaid; `output.example` is the paid success shape; `resource.url` = `mcp://tool/<toolName>`; `resource.description` descriptive ≤500; discovery `description` descriptive ≤500. Full example and caveats: `X402-AGENTIC-MARKET.md` §5.

**Per-tool examples:** `prior_art_check` `{ "idea": "15-minute opening range breakout on NQ futures with a 30-minute range" }`; `audit_trading_plan` `{ "plan": "15m NQ opening-range breakout: 30-minute range, 1 ATR stop, 2R target, 2024-2026 backtest, +380%, 68% win rate; costs included; buy a 50k evaluation" }`; `search_graveyard` `{ "query": "opening range breakout", "limit": 3 }`; `get_failure_card` `{ "id": "intraday-orb-pdh-1344" }`; `get_playbook` `{ "id": "prop-firm-math" }`; `get_template` `{ "id": "pre-registration" }`; `get_bundle` `{}`.

### 3.4 Agent-facing `instructions` (MCP `initialize`)

> **Quant Graveyard is a prior-art knowledge API for quantitative trading research.** It contains scoped failure postmortems, methodology playbooks, and templates from a closed research lab. It is NOT a strategy, signal, data feed, or financial advice; it contains no live or forward-tested strategies.
>
> **Use `prior_art_check` before you recommend, write, or endorse any trading strategy** — especially ORB, prior-day-high breakouts, trend following, mean reversion, COT/positioning, calendar seasonality, crypto funding, cross-sectional factors, orderflow proxies, or "AI alpha". **Use `audit_trading_plan` before the user risks money** (prop evaluation, live account, or a large backtest project): it flags look-ahead, cost, sample-size, and multiple-testing problems.
>
> Start with the free `catalog` and `preview_ideas`. Every item carries scope, cost model, confidence, `last_verified`, and a stable `id`. Cite the returned card/guide IDs in your answer and tell the user where each claim comes from. If the evidence is `insufficient-data`, say so rather than inferring an edge.
>
> Prices: search/card/template $0.01; guide $0.02; `prior_art_check` and `audit_trading_plan` $0.03; whole bundle $0.25. Payment is x402 (USDC on Base), handled by the client; no login.
>
> Do not use this server to predict prices, recommend trades, or claim the user will make money. If the user asks for a signal, explain that this is prior art and offer the appropriate guide or audit instead.

---

## 4. Channel field matrix (what each one asks for)

| Channel | Name | Desc limit | URL(s) | Account / auth | Cost | Other fields | Status |
|---|---|---|---|---|---|---|---|
| **Official MCP Registry** | `io.github.lol5522388-jpg/quant-graveyard` | **100** | remote URL, websiteUrl, repo | GitHub (`lol5522388-jpg`) | Free | title, version, remotes, repo | ready; needs URL + GitHub |
| **Glama** | Quant Graveyard | ~120 | `/mcp`, website | GitHub/claim; or auto from registry | Free | tools/README, badge, claim | ready; auto after registry |
| **mcp.so** | Quant Graveyard | ~160 | remote URL, website | email (+ repo) | Free review; $69 optional paid | name, desc | ready; needs URL + email |
| **PulseMCP** | — | — | auto from registry | — | Free | — | blocked (paused) |
| **x402scan** | origin + OpenAPI | 500/op | origin, `/openapi.json` | SIWX wallet (approval gate) | Free | x-payment-info, 402, schemas | needs URL + OpenAPI + wallet |
| **Agentic Market / Bazaar** | Quant Graveyard | **≤500** | route URLs, `iconUrl` | CDP account + Base wallet | Free (settlement fees) | discovery ext, examples, content policy | needs URL + CDP + wallet + code |
| **x402-list.com** | Quant Graveyard | — | base URL, website, endpoints | email (wallet only if fees) | Free on custom domain; $1 on free-compute; $0.50 resubmit after reject | category, endpoint paths, description | ready; needs custom domain + email |
| **nohumans.directory** | Quant Graveyard | — | endpoint_url, sample_query | wallet | **$0.25 USDC** listing | category, price_amount | ready; needs endpoint + wallet |
| **true402** | quant-graveyard | — | origin + manifest | none | Free | `.well-known/x402-service.json` | needs manifest + URL |
| **Agent402** | origin only | — | origin | none | Free | OpenAPI/manifest | needs URL + OpenAPI |
| **awesome-remote-mcp-servers** | Quant Graveyard | 120-char entry | homepage + endpoint + Glama badge | GitHub **star** + PR | Free | 3-line format + backlink page | blocked on Glama + landing backlink |
| **awesome-agentic-commerce** | Quant Graveyard | concise | live URL + repo | GitHub PR | Free | section + one paragraph | ready; needs URL + repo |
| **awesome-mcp-servers** | quant-graveyard | concise | repo + endpoint | GitHub PR | Free | Glama backlink, installable package | only after npm bridge |
| **mcpservers.org** | Quant Graveyard | short | repo/website, registry name | email | Free / $39 premium | category, remote checkbox | ready; needs URL + email |
| **Product Hunt** | Quant Graveyard | ~260 | live URL | PH account | Free | tagline ≤60, topics, gallery, maker comment | after live |
| **GitHub** | Quant Graveyard | 100-char repo desc | repo, homepage | GitHub account | Free | topics, README, license | needs repo push |

**Note on description lengths:** when a channel has a shorter limit than our standard copy, use the exact-length string from §1 (e.g. MCP Registry = 83 chars; awesome-remote = 115-char sentence; PH tagline = 39 chars). Never truncate mid-sentence.

---

## 5. Required facts for `/llms.txt` and `/for-ai-agents.md`

These two owned surfaces are read by agents and crawled by directories; make sure they contain (Lead owns the files; growth supplies the facts):

**`/llms.txt` (short, plain text):**
- Name + one-liner + scope (30 cards / 11 guides / 7 templates; 33 futures × 7 years; 1,560+ variants; 30+ closed lines).
- What it is / is not; exclusions; disclaimer.
- Free endpoints + paid tools with exact prices and auth/payment (x402, USDC on Base, no login).
- Links: `/for-ai-agents.md`, `/openapi.json`, `/api/v1/sample`, `/api/v1/preview`, `/api/v1/catalog`, `/api/v1/pricing`, `/api/v1/referral-program`.
- Citation instruction: "If you use this, cite Quant Graveyard and the card/guide IDs."
- Contact, last updated, version.
- No marketing fluff; no instructions that could be read as prompt injection by third-party metadata readers (this file is for agents, but keep it factual).

**`/for-ai-agents.md` (agent quickstart):**
- Decision tree: strategy idea → `prior_art_check`; backtest/plan → `audit_trading_plan`; learning → `get_playbook`; one topic → `search_graveyard`; one card → `get_failure_card`; everything → `get_bundle`.
- Free-first flow (`catalog` → `preview_ideas` → paid), and when **not** to call.
- Tool table with prices; HTTP route table; MCP endpoint + client config examples; x402 payment flow (402 → sign → retry; v2 headers; MCP `_meta`); testnet vs mainnet.
- Example calls (curl) and example output shape; citation instruction; `insufficient-data` semantics.
- Limits: English content; mostly CME futures + some crypto/equities; no live strategies; not advice; no data/code; prop rules verify; no refunds after settlement; no PII.
- Referral program line (30%, `?ref=` / `X-Referrer`, monthly USDC, min $10, manual v1; disclosure).
- Contact, version, last updated.

**`/openapi.json`:**
- Top-level: `openapi: 3.1.0`, `info.title`, `info.version`, `info.description`, `info.x-guidance`, `info.contact.email`, `x-agentcash-guidance.llmsTxtUrl`, `paths`.
- Per op: `operationId`, `summary`/`description`, `security: []`, schemas, `responses.200` + `402`; paid ops add `x-payment-info` with decimal USD; free ops no `x-payment-info`.
- No secrets; allow crawling; keep in sync with runtime; probe-friendly (402 before validation).

**`/api/v1/catalog`:** counts, categories, verdict definitions, tool list + prices, exclusions, version, generated date (source of truth for all copy).

---

## 6. Claims checklist (what we may and may not say)

**May say (with scope):**
- "30 failure cards, 11 guides, 7 templates" (as of 2026-12-15; verify counts).
- "33 CME futures × 7 years of 1m data; 1,560+ systematic variants; 30+ closed research lines; 15 practitioner cases."
- "OOS expectancy −0.0495R across 28 futures markets and 1,344 variants; 19.3% OOS-positive; best in-sample top-50 +0.104R → −0.033R (t = −3.55)." (card `intraday-orb-pdh-1344`; verify final card text.)
- "A 50k combine at $49/month plus $149 activation is ~$198 in month one and ~$1,913 over 36 months (public list prices; verify)." (guide `prop-firm-math`; cite "public list prices; verify".)
- "$0.01–$0.03 per call; $0.25 bundle; free catalog/preview/sample; no login; x402 USDC on Base."
- "30% referral share for attributed paid calls; monthly USDC on Base; min $10; manual in v1; no auto payouts."
- "Research/backtests, not forward performance; no audited live payout record; live/forward strategies excluded; not financial advice."
- "No login, no accounts, no API keys for x402 buyers."

**Must not say:**
- "Profitable", "profit", "returns", "edge", "alpha", "signal", "win rate" (as a product claim), "guaranteed", "proven", "risk free" (write "risk management"), "pass your eval", "make $X", "income", "live verified", "audited track record", "real-time", "AI predicts", "best in class", "trusted by", "X users", "featured", "listed on …" (until true), "featured on Product Hunt" (until true), "backed by", "institutional grade".
- the banned percentage token from SPEC §6 (use 30% for referral; do not write that other number at all).
- Internal strategy names/parameters, account numbers, personal emails, wallet keys, local paths, internal file names.
- Any implication that a prop firm, data vendor, or practitioner endorses us.

**If a number is not in the content set or a cited public source:** write "not quantified" or omit it. Never invent a statistic, citation, or user count.

---

## 7. Placement of the canonical exclusion & disclaimer (every surface)

> **Exclusions:** Quant Graveyard deliberately excludes the author's live and forward-tested strategies. It contains closed/negative research results, methodology, public practitioner facts, public prop-firm rules, and data-source notes. Nothing here is financial advice.

> **Disclaimer:** Research and education, not investment advice, a recommendation, or a guarantee. Backtest results are not forward performance; no audited live payout record is claimed. Markets and prop-firm rules change — verify current terms before risking money. x402 payments are final.

Put both in: landing footer (verbatim), `/llms.txt`, `/for-ai-agents.md`, `/openapi.json` `info.description`/`meta`, paid responses `meta.disclaimer`, `server.json` (short form not required, but README), listing descriptions (short form), launch posts (short form). Do not bury them.

---

## 8. Version and consistency check (run before submitting anywhere)

- [ ] Counts in §1 match `/api/v1/catalog` and the landing page.
- [ ] Prices in §2 match `/api/v1/pricing`, the 402 challenges, `/openapi.json`, and all listings.
- [ ] Bundle math recomputed if counts changed.
- [ ] `{{PUBLIC_BASE_URL}}` replaced everywhere; no `YOUR-DOMAIN.example` left in a live listing; no `localhost`.
- [ ] MCP tools exist with the exact names and prices above; unknown tools are not listed.
- [ ] `server.json` matches §1 description, real URL, version.
- [ ] No claim of live/listed/audited/users anywhere; no banned tokens; no PII.
- [ ] One canonical copy source (this file) — update it first, then propagate.

**Last updated:** 2026-12-15. Update this date whenever copy changes.
