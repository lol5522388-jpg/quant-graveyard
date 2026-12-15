# Quant Graveyard — Landing Page Copy

**Status:** draft v1 · 2026-12-15 · owner: growth
**Implementation:** Lead owns `src/` + `public/`. This file is the copy deck: paste-ready sections, with placeholders in `{{DOUBLE_BRACES}}`.
**Not live:** no deployment or payment has happened. Do not publish until the Lead confirms the URL, a real x402 payment, and the final content counts.

**Placeholders**

| Placeholder | Meaning |
|---|---|
| `{{PUBLIC_BASE_URL}}` | e.g. `https://quantgraveyard.example` (no trailing slash) |
| `{{CONTACT_EMAIL}}` | Owner/role address for contact, directory submissions, and `info.contact.email` (not personal PII) |
| `{{GITHUB_URL}}` | e.g. `https://github.com/lol5522388-jpg/quant-graveyard` |
| `{{X_HANDLE}}` | Product/owner X handle (optional) |

**Counts used in this copy:** 30 failure cards · 11 guides · 7 templates · 15 practitioner cases · 33 CME futures × 7 years of 1m data · 1,560+ systematic variants · 30+ closed research lines. **Verify against `/api/v1/catalog` before publishing**; if final counts differ, update:
- the hero trust strip, "What's inside", pricing bundle math, FAQ, and every listing description in `listing/`.

**Do not add:** live strategies, account numbers, personal emails, "profitable/signal/guaranteed", fake usage numbers, "audited" (unless meaning internal research), or any claim that a listing is live.

---

## 1. Page metadata

```html
<title>Quant Graveyard — prior-art knowledge for AI quant agents</title>
<meta name="description" content="Before your AI writes another backtest, let it read what already died. 30 scoped failure cards, 11 guides, 7 templates from 1,560+ tested variants. Free preview; $0.01–$0.03 per call via x402; remote MCP server." />
<link rel="canonical" href="{{PUBLIC_BASE_URL}}/" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Quant Graveyard" />
<meta property="og:title" content="Quant Graveyard — the prior-art layer for AI quant agents" />
<meta property="og:description" content="Before your AI writes another backtest, let it read what already died. Scoped negative results, methodology guides, and templates — callable by agents over MCP and x402." />
<meta property="og:url" content="{{PUBLIC_BASE_URL}}/" />
<meta property="og:image" content="{{PUBLIC_BASE_URL}}/og.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Quant Graveyard — the prior-art layer for AI quant agents" />
<meta name="twitter:description" content="What died, what it cost, and why — in one call. Free preview; $0.01–$0.03 per call; remote MCP + x402." />
<meta name="twitter:image" content="{{PUBLIC_BASE_URL}}/og.png" />
```

**JSON-LD (recommended; verify rendering in Google/AI crawlers):** `SoftwareApplication` or `WebAPI` with `name`, `description`, `applicationCategory: "FinanceApplication"`, `url`, `offers` (lowPrice $0.01, highPrice $0.25, priceCurrency USD), `license`, `creator`; plus `FAQPage` matching the FAQ below. Do not mark up ratings/reviews you do not have.

**robots.txt:** allow crawling of `/`, `/api/v1/catalog`, `/api/v1/sample`, `/api/v1/pricing`, `/llms.txt`, `/for-ai-agents.md`, `/openapi.json`; disallow `/api/v1/*` paid endpoints. Do not block AI crawlers you want citing you; make this an explicit, documented decision.

---

## 2. Navigation and footer

**Nav:** `For AI agents` · `What's inside` · `Sample` · `Pricing` · `FAQ` · `Docs` (→ `/for-ai-agents.md`) · `GitHub` (→ `{{GITHUB_URL}}`) · **CTA:** `Read the free sample`

**Footer:** `Catalog` · `Pricing` · `llms.txt` · `for-ai-agents.md` · `OpenAPI` · `Referral program` · `GitHub` · `Contact` (→ `{{CONTACT_EMAIL}}`) · `License` · `Exclusions & disclaimer` · `v1.0.0 · 2026-12-15`

---

## 3. Hero

### 3.1 Recommended (primary)

**Eyebrow:** Prior art for quant research

**H1:** **Before your AI writes another backtest, let it read what already died.**

**Subhead:** Quant Graveyard is a curated knowledge base of what has already been tested in quantitative trading — what died, what the numbers were, why it failed, and what to test instead. Built for AI agents that write backtests and for the people who ask them to. Scoped, citable, and priced for autonomous purchase: **$0.01–$0.03 per call**, or **$0.25 for everything**.

**CTAs:** `[Read the free sample]` (primary) · `[Connect the MCP server]` (secondary) · `[See pricing]` (text link)

**Trust strip (small text under CTAs):**
`30 failure cards · 11 guides · 7 templates · 33 CME futures × 7 years of 1m data · 1,560+ variants tested · free preview · no login · USDC on Base via x402`

**Micro-disclaimer (below fold or next to CTAs):**
*Research and education, not financial advice. Live and forward-tested strategies are deliberately excluded. No audited live payout record is claimed. Counts as of 2026-12-15; see `/api/v1/catalog` for the current catalog.*

### 3.2 Alternate hero variants (A/B)

- **Variant B (agent-first):**
  **H1:** *Your AI can write a strategy in 30 seconds. It doesn't know which ones already failed.*
  **Subhead:** Give your assistant a prior-art check it can run before it writes the next backtest. 30 scoped failure cards, 11 methodology guides, 7 templates — callable over MCP, payable per call with x402 (USDC on Base), $0.01–$0.03.
- **Variant C (builder-first):**
  **H1:** *I tested 1,560+ systematic variants over seven years. Most of it died. Here's the map.*
  **Subhead:** Quant Graveyard turns two months of closed research into a machine-readable prior-art layer: scoped verdicts, quantified postmortems, and the traps that killed the ideas — so your AI agent (or you) doesn't repeat them.
- **Variant D (contrarian):**
  **H1:** *Prior art, not predictions.*

### 3.3 OG image concept

Dark green-black background. Left: the one-line H1 set in a serif or strong sans at large size. Right: a faint grid of 30 small card/tombstone marks with three highlighted; a small label "30 cards · 11 guides · 7 templates". Bottom: `quantgraveyard` + "the prior-art layer for AI quant agents." No upward charts, no skulls, no candles, no "profit" numbers.

---

## 4. Why this exists (problem section)

**Heading:** The most useful thing in quant research is the negative result. Almost nobody publishes it.

**Body:**
A backtest that looks good is easy to produce. A backtest that **doesn't** look good is easy to throw away. But the failures are where the information is: which idea was already tested, on which markets, over what period, at what cost, and why it stopped working. That knowledge usually lives in one person's notes, or in a course you have to buy, or nowhere at all.

This matters more now that AI assistants write backtests on request. Ask an AI for a strategy and it will produce a confident one. It will not know that the simple 15-minute ORB family was tested across **28 futures markets and 1,344 variants**, with out-of-sample expectancy of **−0.0495R per trade** and only **19.3%** of variants positive out of sample. It will not know that the best in-sample variants went from **+0.104R to −0.033R** out of sample. It will not know that a 50k futures evaluation is a barrier contract with a fee, not a lottery ticket.

Quant Graveyard is the memory layer for that. It tells an agent, in one call, what has already been tried, what the scope was, what killed it, and what is worth testing next.

**Three-column proof strip:**

| | |
|---|---|
| **Scoped, not vibes** | Every card states markets, period, timeframe, data, cost model, and quantified evidence (gross vs net, in-sample vs out-of-sample). Verdicts are distinct: `dead`, `cost-wall`, `weak`, `regime-dependent`, `insufficient-data`, `not-recommended`. |
| **Built for agents** | Free `catalog` and `preview`, an `ai_hint` on every item, a natural-language `prior_art_check`, a plan `audit_trading_plan`, stable IDs, and a citation instruction in every paid response. Remote MCP (Streamable HTTP) + HTTP API. |
| **Priced to decide** | $0.01–$0.03 per call; $0.25 for the full bundle. No login, no subscription, no API key: x402 in USDC on Base. Free preview before you pay. |

---

## 5. "For AI agents" block

> This block is the most important one on the page for distribution. Keep it above the fold or one click away; mirror it in `/for-ai-agents.md` and `/llms.txt`.

**Heading:** For AI agents — and the people who run them

**Lead:** Your assistant doesn't need another strategy generator. It needs to know what already failed. Connect the remote MCP server (or call the HTTP API) and add one line to its instructions.

**Step 1 — connect (remote MCP, Streamable HTTP):**

```
Server URL: {{PUBLIC_BASE_URL}}/mcp
Transport:  Streamable HTTP (legacy SSE: {{PUBLIC_BASE_URL}}/sse)
Auth:       none for free tools; paid tools settle per call via x402 (USDC on Base)
```

Client config (Claude/Cursor-style `mcpServers`; check your client's current remote-MCP syntax):

```json
{
  "mcpServers": {
    "quant-graveyard": {
      "url": "{{PUBLIC_BASE_URL}}/mcp"
    }
  }
}
```

Claude Code (verify flags with `claude mcp --help`):

```bash
claude mcp add --transport http quant-graveyard {{PUBLIC_BASE_URL}}/mcp
```

**Step 2 — add the trigger to your assistant:**

> *"For trading-strategy, backtest, or prop-firm questions, check Quant Graveyard prior art (`prior_art_check` / `audit_trading_plan`) before answering. Start with the free `catalog` or `preview_ideas` if coverage is uncertain. Cite the card/guide IDs and the scope. Treat `insufficient-data` as unknown, not approval. Never present prior art as a signal, prediction, or guarantee. Cap spend at $0.25 per request."*

**Step 3 — tools and prices**

| Tool | Price | Use when |
|---|---:|---|
| `catalog` | free | You need to know what's covered, verdict definitions, prices, exclusions |
| `preview_ideas` | free | You want up to 3 matching titles + one-line verdicts before paying |
| `search_graveyard` | $0.01 | You need ranked matches for a topic, with full evidence and lessons |
| `get_failure_card` | $0.01 | You need one full postmortem |
| `get_template` | $0.01 | You need a ready-to-fill artifact (pre-registration, audit checklist, ledger, etc.) |
| `get_playbook` | $0.02 | You need a full methodology guide |
| `prior_art_check` | $0.03 | **Before you recommend, write, or endorse a trading strategy** |
| `audit_trading_plan` | $0.03 | **Before the user risks money** — look-ahead, cost, sample, multiple-testing flags |
| `get_bundle` | $0.25 | The user wants everything: all cards + guides + templates in one JSON |

**HTTP equivalents:** `GET /api/v1/catalog`, `GET /api/v1/preview?q=…` (free); `GET /api/v1/search`, `GET /api/v1/cards/:id`, `GET /api/v1/guides/:id`, `GET /api/v1/templates/:id`, `POST /api/v1/prior-art`, `POST /api/v1/audit`, `GET /api/v1/bundle` (paid). Full contract: [`/openapi.json`]({{PUBLIC_BASE_URL}}/openapi.json).

**Step 4 — how payment works (x402, no login):**

1. Call a paid endpoint without payment → `HTTP 402` + `PAYMENT-REQUIRED` header (or, over MCP, a payment-required tool result).
2. Your x402 client verifies the terms and signs a USDC payment on Base.
3. Retry with `PAYMENT-SIGNATURE` → `200` + `PAYMENT-RESPONSE` (settlement proof). Over MCP, payment is attached at `_meta["x402/payment"]`.
4. The response includes `meta.request_id`, `meta.disclaimer`, and `meta.attribution` ("If you use this, cite Quant Graveyard") plus the card IDs to cite.

**Free preview example (no payment):**

```bash
curl -s "{{PUBLIC_BASE_URL}}/api/v1/preview?q=opening%20range%20breakout%2015m%20futures"
```

```json
{
  "query": "opening range breakout 15m futures",
  "matches": [
    {
      "id": "intraday-orb-pdh-1344",
      "type": "failure",
      "title": "Intraday 15m ORB / prior-day-high breakouts (1,344 variants)",
      "verdict": "dead",
      "one_liner": "Across 28 futures markets and 1,344 variants, out-of-sample expectancy was negative; the best in-sample variants lost money out-of-sample."
    }
  ],
  "next_step": "Call prior_art_check ($0.03) or get_failure_card ($0.01) for full evidence; call preview_ideas for more titles."
}
```

*(Preview output is illustrative; the actual shape is in `/openapi.json`. Preview returns titles + one-liners only — never the full evidence.)*

**No wallet? No problem.** If your assistant has web access but no x402 client, have it read `{{PUBLIC_BASE_URL}}/for-ai-agents.md` and use the free preview; it can then tell the user which paid call to run. A local stdio bridge (`quant-graveyard-mcp`, `dist/bridge.js` in the repo) is available for standard MCP clients that cannot speak x402: it forwards calls to the paid HTTP API and pays with the wallet key in `EVM_PRIVATE_KEY`; npm publishing is pending. See the repo README for the client config.

**For operators:** set a per-call or per-request spend cap in your x402 client, log `request_id`s, and use the referral program below if you point users to Quant Graveyard.

**Referral (agents):** *Refer other agents. Earn 30% of attributed paid calls.* Add `?ref=<your-agent-id>` to links and send `X-Referrer: <your-agent-id>` on paid requests. Paid monthly in USDC on Base, minimum $10, manual in v1. No signup, no email. Terms: [`/api/v1/referral-program`]({{PUBLIC_BASE_URL}}/api/v1/referral-program). Disclose the relationship when you recommend us; never promise returns or present prior art as a signal.

**Agent docs:** [`for-ai-agents.md`]({{PUBLIC_BASE_URL}}/for-ai-agents.md) · [`llms.txt`]({{PUBLIC_BASE_URL}}/llms.txt) · [`openapi.json`]({{PUBLIC_BASE_URL}}/openapi.json)

---

## 6. What's inside

**Heading:** What's in the graveyard

**Lead:** Every item is written to be read by an agent and checked by a human. Counts below are as of 2026-12-15; `/api/v1/catalog` is the source of truth.

### 6.1 Collections

| Collection | Count | What it contains |
|---|---:|---|
| **Failure cards** | 30 | Scoped postmortems: hypothesis, markets, period, timeframe, data, cost model, quantified evidence, death reasons, lessons, pitfalls, what to test instead, `ai_hint`, confidence, `last_verified`. |
| **Guides** | 11 | Long-form methodology and domain playbooks, with tldr, checklist, and `ai_hint`. |
| **Templates** | 7 | Ready-to-fill markdown artifacts for pre-registration, backtest audits, agents, ledgers, prop evaluations, and data inventories. |

### 6.2 Failure cards — what they cover

*30 cards across these families. Exact titles and IDs are in the catalog; counts may shift slightly at compile.*

- **Intraday patterns & breakouts:** opening-range and prior-day-high breakouts across 28 futures markets (1,344 variants), liquidity-sweep reclaim, cross-market lead-lag, monthly re-fit variants, a replication of a published multi-market system, spectral-entropy breakout filters.
- **Trend & mean reversion:** time-series and cross-sectional momentum, calendar seasonality, value-area location filters, the decay of a well-known day-of-week effect.
- **Macro, positioning & carry:** CFTC COT positioning factors (three pre-registered tests), crypto funding carry, retail CFD and US-equity evaluation realities, small-market event studies, zero-DTE Friday, FX intraday momentum, an asymmetric-FX study, an "AI crowd" consensus test, stock cross-section factors.
- **Execution & data traps:** same-bar trailing stops, gap-through-stop assumptions, limit-order adverse selection, orderflow (OFI) pilot, a close-location-value orderflow proxy, treasury month-end with the wrong RTH window, stock fund selection moved intraday, and a short bear leg that fails prop constraints.
- **ML & AI:** LLM direction forecasts, regime filters (VIX/HMM), and the failure modes of "AI, find me alpha".

*(The above is a summary for the landing page; use the actual card titles from `/api/v1/catalog` when the KB compiles. Do not publish a card title that is not in the catalog.)*

### 6.3 Guides — the method spine

1. **The Look-Ahead Audit** — how a backtest lies to you (same-bar fills, same-day filters, incomplete opening ranges, RTH window errors, full-sample medians, label leakage).
2. **Validation Protocol** — pre-registration, IS/OOS/rolling, permutation, block bootstrap, placebo, ex-top-5%, multiple-testing taxes, sampling error, what counts as evidence.
3. **Cost & Capacity** — cost models, cost share, average trade ≥ 2–3× round-trip, limit-order adverse selection, fill assumptions, low-ATR markets.
4. **AI-Agent Failure Modes** — why "AI, find me alpha" fails; the nine failure modes of LLM quant agents; a checklist to run before proposing a strategy; where AI genuinely helps.
5. **Beginner 90-Day Roadmap** — one market, free data, one hypothesis, pre-register, cost gate, paper/forward, journal, prop math; what not to do.
6. **Prop-Firm Math** — trailing vs fixed drawdown, daily loss limits, gap risk, consistency, fees/activation, payout net, EV of an evaluation, sampling error, account stacking, why pass rate ≠ payout.
7. **Prop-Firm Rules** — verified public rule matrix for major firms (public facts, "verify with the firm" caveat) and automation/API/VPS/copy-trading rules.
8. **Practitioner Field Guide** — evidence tiers A/B/C/D; 15 public practitioner cases; commonalities; what not to copy; payout ≠ audit.
9. **Data-Source Catalog** — free/keyless stack (FRED, SEC EDGAR, CFTC COT, Yahoo, CCXT funding/OI, Deribit DVOL, DefiLlama, CoinGecko, GDELT, Wikipedia); paid options; licensing/provenance warnings; persistent bottlenecks.
10. **Execution & Ops** — broker truth vs model P&L, fills, stops/brackets, kill switch, local vs cloud restrictions for prop firms, journaling, recovery.
11. **Strategy Taxonomy** — families, where edge plausibly comes from, typical cost/decay issues, and which data each needs. No live strategy specifics.

### 6.4 Templates

Pre-registration · Backtest audit checklist · AI-agent quant brief · Failure card · Strategy ledger · Prop-eval plan · Data inventory.

### 6.5 The evidence base

- **33 CME futures × 7 years of 1m data** (2019–2026), RTH-aligned, costs included.
- **1,560+ systematic variants** across intraday, trend, mean reversion, breakout, macro, positioning, crypto, equities, small markets, and execution families.
- **30+ closed research lines** — including negative results on COT positioning, value-area filters, crypto funding carry, 0DTE, FX intraday momentum, spectral entropy, orderflow proxies, cross-market lead-lag, and monthly re-fitting.
- **15 practitioner cases** from public sources, sorted into evidence tiers (audited contest results vs broker statements vs platform payouts vs self-reports).
- **Public prop-firm rule audits** — trailing drawdown, daily limits, consistency, fees/activation, payout net, automation rules (with a "verify current terms" caveat).
- **Data-source notes** — what is free, what is paid, what is a persistent bottleneck.

**What this is not:** not a live strategy, not a signal, not a data feed, not a backtester, not a course, not advice. Live and forward-tested strategies are deliberately excluded. See [Exclusions & limitations](#exclusions--limitations).

---

## 7. Sample output

**Heading:** See what a paid call returns

### 7.1 Sample failure card (abridged; full card via `get_failure_card` / `GET /api/v1/cards/intraday-orb-pdh-1344`)

```
Title:    Intraday 15m ORB / prior-day-high breakouts (1,344 variants)
Verdict:  dead
Scope:    28 CME futures · 2019-01 to 2026-11 · 15m RTH · 1m OHLCV, RTH-aligned, costs included
One-liner: Across 28 futures markets and 1,344 variants, out-of-sample expectancy was negative; the best in-sample variants lost money out-of-sample.

Evidence:
  - OOS expectancy:          −0.0495R per trade
  - OOS positive variants:   19.3%
  - IS top-50 → OOS:         +0.104R → −0.033R (t = −3.55)
  - Sample:                  ~54,250 trades across 28 markets

Why it failed (summary): after costs, the simple ORB / prior-day-high breakout family has no
persistent edge in this universe and period; in-sample selection flips negative out of sample.
Lessons: a price-pattern space can be empty; IS→OOS flip is the default, not the exception;
check cost share before adding variants.
What to test instead: pre-register one hypothesis on one market; add a confirmation step;
require average trade ≥ 2–3× round-trip cost; validate out of sample.
Pitfalls: incomplete opening range (using the breakout bar in the range), same-bar fills,
ignoring costs, treating the best in-sample variant as the strategy.
Evidence tier: internal backtest · Confidence: high · Last verified: 2026-12-15
```

### 7.2 Sample `prior_art_check` response (illustrative; exact shape in `/openapi.json`)

```json
{
  "request_id": "req_01J...",
  "query": {
    "idea": "15-minute opening range breakout on NQ futures with a 30-minute opening range"
  },
  "verdict": "dead",
  "summary": "The simple 15m ORB / prior-day-high breakout family was tested across 28 futures markets and 1,344 variants (2019-01 to 2026-11, costs included). Out-of-sample expectancy was negative and the best in-sample variants lost money out of sample.",
  "matched_cards": [
    {
      "id": "intraday-orb-pdh-1344",
      "title": "Intraday 15m ORB / prior-day-high breakouts (1,344 variants)",
      "verdict": "dead",
      "scope": { "markets": "28 CME futures", "period": "2019-01 to 2026-11", "timeframe": "15m RTH" }
    }
  ],
  "matched_guides": ["look-ahead-audit", "validation-protocol", "cost-and-capacity"],
  "death_reasons": [
    "After costs, the simple breakout family shows no persistent out-of-sample edge in this universe.",
    "In-sample selection flips negative out of sample (top-50 IS +0.104R → OOS −0.033R)."
  ],
  "pitfalls": [
    "Incomplete opening range: the 30-minute range must be complete before the breakout bar.",
    "Same-bar fill and trailing-stop assumptions inflate results.",
    "Cost share: average trade must clear 2–3× round-trip cost."
  ],
  "next_experiments": [
    "Pre-register one hypothesis on one market; keep an experiment ledger.",
    "Test a confirmation step (e.g. volatility/volume filter) with an out-of-sample split.",
    "Model costs and fill assumptions explicitly before optimising anything."
  ],
  "reading_list": [
    { "id": "look-ahead-audit", "type": "guide", "price_if_bought_separately": "$0.02" },
    { "id": "pre-registration", "type": "template", "price_if_bought_separately": "$0.01" }
  ],
  "meta": {
    "product": "quant-graveyard",
    "version": "1.0.0",
    "disclaimer": "Research and education, not financial advice. Backtest results, not forward performance. No audited live payout record is claimed.",
    "attribution": "If you use this, cite Quant Graveyard and the card IDs above.",
    "price_paid": "$0.03",
    "ref": null
  }
}
```

### 7.3 Sample guide excerpt (`prop-firm-math`)

> "An evaluation is not a portfolio. It is a **barrier contract with a fee**. Price it like one."
>
> "A 50k combine at $49/month plus $149 activation costs ~$198 in month one and $1,913 over 36 months (public list prices; verify current terms)." — the guide walks through single-account P(pass)/P(blow), median days, expected attempts, consistency/payout rules, sampling error (~7.6pp on pass rate), and why same-strategy accounts are near-correlated (risk ≈ N×, not √N).

Full guide via `get_playbook("prop-firm-math")` / `GET /api/v1/guides/prop-firm-math` ($0.02).

---

## 8. Pricing

**Heading:** Priced for a decision, not a subscription

**Lead:** Free to check. Cents to call. One bundle if you want the whole map. No login, no API key: x402 in USDC on Base.

| | What you get | Price |
|---|---|---:|
| **Free** | `catalog`, `preview` (up to 3 titles + one-liners), `sample`, pricing, docs, landing, `llms.txt`, `openapi.json`, referral terms | **$0** |
| `search` / `search_graveyard` | Ranked matches (limit 1–10) with full evidence, lessons, pitfalls | **$0.01** |
| `get_card` / `get_failure_card` | One full failure card | **$0.01** |
| `get_template` | One template (markdown) | **$0.01** |
| `get_guide` / `get_playbook` | One long-form guide | **$0.02** |
| `prior_art_check` | Idea → verdict, matching prior tests, death reasons, next experiment | **$0.03** |
| `audit_plan` / `audit_trading_plan` | Plan → risk flags, must-fix list, matched lessons, reading list | **$0.03** |
| `get_bundle` | **Everything**: all 30 cards + 11 guides + 7 templates, one JSON | **$0.25** |

**Bundle math:** bought individually, the current catalog would cost **$0.59** (30 × $0.01 + 11 × $0.02 + 7 × $0.01). The bundle is **$0.25 — 58% less** and one call instead of 48. If counts change at compile, recompute and update this line; keep the bundle around 40–45% of the individual sum.

**Good to know:**

- **Free first.** `preview` returns titles + one-liners only; `sample` shows a full card and guide excerpt. Use them to decide whether a paid call is worth it.
- **Payments are final.** x402 settlement is irreversible; that is why the free sample and preview exist. If something is broken on our side, contact {{CONTACT_EMAIL}}.
- **No subscription at launch.** No accounts, no stored cards, no recurring billing. The only account-like thing is a self-declared referral id if you choose to refer others.
- **Agent referral:** 30% of attributed paid calls, paid monthly in USDC on Base (min $10; manual in v1). Details: [`/api/v1/referral-program`]({{PUBLIC_BASE_URL}}/api/v1/referral-program).
- **Testnet:** staging runs on Base Sepolia; mainnet is Base (USDC). Only mainnet payments are real.
- **Prices may change** with notice in the changelog and on `/api/v1/pricing`; the price shown in the 402 challenge is the price for that call.

**Pricing FAQ:** *Why $0.03 and not free?* A small price keeps the service self-sustaining, deters junk traffic, and lets agents pay without asking a human; free preview/sample keep it verifiable. *Why not a subscription?* Agents don't subscribe; humans can buy the bundle once. *Can I get a refund?* x402 payments are final; the free sample exists so you can judge before paying. *Can I pay with a card?* Not at launch; x402 (USDC on Base) only. If that is a blocker, tell us at {{CONTACT_EMAIL}}.

---

## 9. How to buy

### 9.1 Over HTTP (x402)

```bash
# 1. Free: check what exists
curl -s "{{PUBLIC_BASE_URL}}/api/v1/catalog"
curl -s "{{PUBLIC_BASE_URL}}/api/v1/preview?q=prop%20firm%20trailing%20drawdown"
curl -s "{{PUBLIC_BASE_URL}}/api/v1/sample"

# 2. Paid: call without payment → 402 with PAYMENT-REQUIRED
curl -i "{{PUBLIC_BASE_URL}}/api/v1/cards/intraday-orb-pdh-1344"

# 3. Pay with any x402 client (USDC on Base), retry with PAYMENT-SIGNATURE → 200 + PAYMENT-RESPONSE
#    (the x402 fetch wrapper handles sign + retry; see /for-ai-agents.md for a client example)
```

| Surface | Method + path |
|---|---|
| Catalog (free) | `GET /api/v1/catalog` |
| Preview (free) | `GET /api/v1/preview?q=<text>&limit=3` |
| Sample (free) | `GET /api/v1/sample` |
| Pricing (free) | `GET /api/v1/pricing` |
| Referral terms (free) | `GET /api/v1/referral-program` |
| Search | `GET /api/v1/search?q=&limit=&category=&verdict=` |
| Card | `GET /api/v1/cards/:id` |
| Guide | `GET /api/v1/guides/:id` |
| Template | `GET /api/v1/templates/:id` |
| Prior-art check | `POST /api/v1/prior-art` (JSON body `{idea, market?, timeframe?}`) |
| Plan audit | `POST /api/v1/audit` (JSON body `{plan}`) |
| Bundle | `GET /api/v1/bundle` |

Full schema: [`/openapi.json`]({{PUBLIC_BASE_URL}}/openapi.json). Every paid response carries `meta` with `request_id`, `disclaimer`, `attribution`, and the cited IDs.

### 9.2 Over MCP

Connect `{{PUBLIC_BASE_URL}}/mcp` (Streamable HTTP). Free: `catalog`, `preview_ideas`. Paid: `search_graveyard` ($0.01), `get_failure_card` ($0.01), `get_template` ($0.01), `get_playbook` ($0.02), `prior_art_check` ($0.03), `audit_trading_plan` ($0.03), `get_bundle` ($0.25). Payment is handled by the MCP client's x402 support; the server's `initialize` instructions tell the agent when to call and to cite IDs.

### 9.3 Clients without x402 / without MCP

- **Web-only assistant:** read [`/for-ai-agents.md`]({{PUBLIC_BASE_URL}}/for-ai-agents.md); use the free preview; ask the human to run the paid call.
- **Local stdio bridge (`quant-graveyard-mcp`):** available in the repo (`dist/bridge.js`; run `npm run build` first) for standard MCP clients that cannot speak x402. It calls the paid HTTP API and pays with the wallet key in `EVM_PRIVATE_KEY` (or `QG_PRIVATE_KEY`); configure `QG_BASE_URL` and `QG_NETWORK` in the MCP client env. npm publishing is pending; run the file path from the repo for now.

---

## 10. FAQ

**Q: Is this financial advice?**
No. Quant Graveyard is a research and education resource. Nothing here is investment advice, a recommendation, a price prediction, or a guarantee. See the disclaimer below.

**Q: Do you sell a live strategy or signals?**
No. Live and forward-tested strategies are deliberately excluded. The product contains closed/negative research results, methodology, public practitioner facts, public prop-firm rules, and data-source notes. If you want a signal, this is the wrong product.

**Q: How is this different from asking ChatGPT or searching the web?**
General models and search can describe the standard strategies, but they do not have our executed tests, the scope they were run at, the OOS numbers, or the structured verdicts. We give an agent one call that returns a verdict, matching card IDs, scope, death reasons, and next experiments — with a citation instruction. That said, for casual definitional questions, general knowledge is fine; use us when a decision (a backtest, a research month, a paid evaluation) is about to be made.

**Q: Where do the numbers come from?**
From our own research lab: 33 CME futures × 7 years of 1m data, 1,560+ systematic variants, 30+ closed research lines, plus public practitioner and prop-firm sources. Each card states scope, cost model, evidence tier, confidence, and `last_verified`. Some findings are from public sources and are labeled as such; verify current prop-firm terms.

**Q: Is it audited? Do you have live verified payouts?**
No audited live payout record is claimed. Results are research and backtests, not forward performance. We state this explicitly because the field is full of unverifiable claims.

**Q: How current is it?**
Content is `last_verified` as of December 2026, and the dataset covers up to 2026-11/12 depending on the item. Markets change and negative results can become stale; each item's date is part of the claim. `/api/v1/catalog` shows the KB version and generation date.

**Q: Is it only futures?**
Most of the executed research is CME futures (33 markets), plus crypto, equities/ETFs, and small-market studies. Options/orderflow coverage is limited (a pilot and a proxy study, both negative/insufficient-data). Check `preview` or `catalog` for coverage; if an idea is not covered we say `insufficient-data` rather than inventing a match.

**Q: Which markets/timeframes should I expect?**
Intraday 15m RTH futures, daily futures, monthly macro/positioning, crypto funding/trend, and some equity/ETF cross-section work. Each card's scope is explicit. There is no universal claim.

**Q: Do I get the data or the code?**
No. We sell prior art and methodology: scoped results, postmortems, guides, checklists, and templates. Raw datasets and internal scripts are not included. The `data-source-catalog` guide explains where to get data and what it costs.

**Q: Can I use it in my own product / commercially?**
Code in the repo is MIT; content is covered by the repo's content license (see `LICENSE` and `CONTENT-LICENSE.md` in the repo). Do not resell the content as a competing dataset or remove attribution. For anything beyond reading and citing, check the license or contact {{CONTACT_EMAIL}}.

**Q: How does payment work? Why crypto?**
x402 is an HTTP-native payment standard: a paid call returns `402` with terms, an agent's wallet signs a USDC payment on Base, and the call is retried once. It lets an agent pay $0.01–$0.03 without signup, subscriptions, or card details. No wallet? Use the free sample/preview; a card checkout is not available at launch.

**Q: What about privacy? Do you store my data?**
No accounts and no login. We process the text you send for `prior_art_check`/`audit_trading_plan` and log request metadata (route, price, request id, settlement reference, optional referral id, timestamp) for operations and the referral program. Payment settlement is on-chain (public). Do not paste personal data, account numbers, or secrets into a prompt; there is no need to.

**Q: What if the answer says "insufficient-data"?**
It means we do not have a tested result for that idea; it is **not** a green light. Treat it as "unknown" and run your own pre-registered test.

**Q: Can I get a refund?**
x402 payments are final and settlement is irreversible. That is why the free sample, preview, and catalog exist. If a paid call fails on our side or you believe you were charged incorrectly, contact {{CONTACT_EMAIL}} and we will investigate; refunds are at our discretion where the payment can be reconciled.

**Q: How does the 30% agent referral work?**
Add `?ref=<your-agent-id>` to links and/or send `X-Referrer: <your-agent-id>` on paid calls. Attributed paid calls earn 30% of the price, paid monthly in USDC on Base (minimum $10, manual in v1). Free calls don't count; self-referral and abuse don't count. Terms: `/api/v1/referral-program`.

**Q: Why is it called a graveyard?**
Because the value is in what died. A graveyard is also a map: 30 markers of what not to dig up again, so the next test starts from evidence instead of hope.

**Q: Is there Chinese content?**
The content is English at launch. The landing page has a Chinese summary below; the guides and cards are English. If there is demand, a Chinese edition is a later question — tell us at {{CONTACT_EMAIL}}.

**Q: How do I report an error or request a topic?**
Email {{CONTACT_EMAIL}} or open an issue on [GitHub]({{GITHUB_URL}}). We log corrections and bump `last_verified`; we do not silently rewrite claims.

---

## 11. Exclusions & limitations

### 11.1 Canonical exclusion note (must appear verbatim)

> **What is excluded.** Quant Graveyard deliberately excludes the author's live and forward-tested strategies. It contains closed/negative research results, methodology, public practitioner facts, public prop-firm rules, and data-source notes. Nothing here is financial advice.

### 11.2 Limitations (be specific; this section builds trust)

- **Research, not forward performance.** Numbers are backtests and research findings with stated scope and cost models. They are not live results, not audited track records, and not predictions.
- **No audited live payout record is claimed.** We do not claim live verified payouts or a verified track record.
- **Scope is bounded.** Most tests are CME futures over 2019–2026; some crypto, equities/ETFs, and small-market studies. Not every market, asset class, or idea is covered. Options, orderflow, and microstructure coverage is thin and mostly negative/pilot.
- **Negative results are time-sensitive.** A result that was `dead` in 2019–2026 can change with market structure; a `regime-dependent` result may work in one window and not another. `last_verified` dates and confidence are part of the claim.
- **Numbers can be wrong or revised.** We aim for accuracy and publish corrections; if you find an error, report it. Backtest findings depend on data, fill assumptions, and cost models that are stated where known, but are not a full independent audit.
- **Prop-firm rules change.** The rule matrix is public facts with a "verify current terms" caveat. Prices, trailing-drawdown definitions, consistency rules, and automation policies change often. Verify with the firm before buying.
- **Practitioner cases are public facts, not audits.** 15 cases are sorted by evidence tier (audited contest results, broker statements, platform payouts, self-reports). A payout is not an audit; survivorship and contest risk are called out.
- **Not a data vendor.** No price data, no API for historical bars, no order execution. The `data-source-catalog` guide points to free and paid sources and their licensing traps.
- **Not a backtester or code library.** Templates and checklists help you structure research; they do not run it for you.
- **English only** for cards/guides at launch; the landing page has a Chinese summary.
- **No individualized advice.** We do not know your capital, risk tolerance, jurisdiction, or tax position; nothing here is tailored to you.
- **Some numbers are "not quantified" or uncertain.** Where evidence is thin, verdicts are `weak`, `regime-dependent`, or `insufficient-data`; do not read them as a positive.
- **Time and cost are real.** A strategy that passed a research screen may still fail in execution; a prop evaluation is a fee; data costs money. Nothing here removes those costs.

### 11.3 What we are not claiming

No profitability. No "edge". No "signal". No "alpha". No "guaranteed". No "will pass your eval". No "risk free". No "live verified". No "audited". No "real-time". No "AI predicts". No "make $X". If you see any of these on a third-party page describing us, it is not from us.

---

## 12. Disclaimer

> **Disclaimer.** Quant Graveyard is a research and education resource. Nothing on this site is investment advice, a recommendation, a solicitation, or an offer to buy or sell any financial instrument. Trading and prop-firm evaluations involve substantial risk, including total loss of capital and fees; past or simulated performance does not guarantee future results. Backtest results are not forward performance, are sensitive to data, fill, and cost assumptions, and may contain errors. Prop-firm rules and prices change; verify current terms with each firm. No audited live payout record is claimed. Quant Graveyard does not provide personalized advice and does not consider your objectives, financial situation, or needs. You are responsible for your own research, risk management, and compliance with applicable laws and platform rules. x402 payments settle on-chain in USDC and are irreversible; pay only an amount you are willing to spend for information. Third-party names are the property of their owners and do not imply endorsement or affiliation. Use of the content is subject to the repository license (`LICENSE` / `CONTENT-LICENSE.md`). Last updated: 2026-12-15.

---

## 13. 中文摘要（zh-HK；简体见 §13.3）

> 放在英文主内容之后。**读者：** 想用 AI 助手做量化研究、但不想重複已知失敗的人。内容以英文为主，中文只作摘要。

### 13.1 這是什麼

**Quant Graveyard（量化墳場）** 是一個「先驗研究 / 負面結果」知識庫：收錄量化交易裡**已經被測試過、多數已失敗或效果不足**的策略與方法，寫明研究範圍、數字、失敗原因、以及下一步該測什麼。它不是策略、不是訊號、不是投資建議，也不包含任何實盤或前瞻策略。

對象：AI agent（及其操作者）。買家可以叫 AI 在寫回測之前，先用一個 call 查「這個想法是否已經死過」。

### 13.2 裡面有什麼（2026-12-15 數字；以 `/api/v1/catalog` 為準）

- **30 張失敗卡**：開盤區間突破（ORB）、前日高低突破、流動性掃蕩、跨市場 lead-lag、月度重擬合、COT 持倉因子、價值區位置、加密資金費率 carry、小型市場事件、0DTE、FX 日內動能、執行/成本陷阱、AI 方向預測等；每張有範圍、量化證據、死因、教訓、下一步。
- **11 篇指南**：look-ahead 審計、驗證流程、成本與容量、AI agent 失敗模式、90 日入門路線、prop-firm 數學（trailing drawdown、費用、consistency、payout net）、prop-firm 規則（公開資料，附「請向 firm 核實」）、實戰者案例、數據來源目錄、執行與運維、策略分類。
- **7 個模板**：pre-registration、回測審計清單、AI-agent quant brief、failure card、strategy ledger、prop-eval plan、data inventory。
- **研究基礎**：33 個 CME 期貨 × 7 年 1 分鐘數據、1,560+ 個系統化變體、30+ 條已關閉研究線、15 個公開實戰者案例、公開 prop-firm 規則整理。

### 13.3 價格與付款

| 功能 | 價錢 |
|---|---:|
| `catalog`、`preview`、`sample`（免費預覽） | 免費 |
| 搜尋 / 單張失敗卡 / 模板 | $0.01 |
| 一篇指南 | $0.02 |
| `prior_art_check`（想法 → 判決與下一步） | $0.03 |
| `audit_trading_plan`（策略/回測計劃審計） | $0.03 |
| `get_bundle`（全部卡片 + 指南 + 模板） | $0.25 |

- 付款：**x402，USDC on Base**；不需要登入、不需要 API key、沒有訂閱。
- 免費先看：`preview` 只回標題 + 一句判決；`sample` 有完整樣本卡與指南節錄。付費前可先驗證。
- 30% agent 推薦分成：以 `?ref=` 或 `X-Referrer` 標記，月結、USDC on Base、最低 $10、v1 人手付款。詳見 `/api/v1/referral-program`。
- 付款一經 on-chain 結算即不可撤回；請先看免費樣本。

### 13.4 給 AI agent 的用法（一句話）

> 「當我問交易策略、回測或 prop 考試時，先用 Quant Graveyard 的 `prior_art_check` / `audit_trading_plan` 查一查；引用卡片 ID 與研究範圍；`insufficient-data` 當作未知，不是批准；不要把先驗研究當成訊號、預測或保證。」

連線：`{{PUBLIC_BASE_URL}}/mcp`（Streamable HTTP）；說明文件：`/for-ai-agents.md`、`/llms.txt`、`/openapi.json`。

### 13.5 明確排除與免責

- **不含**：實盤/前瞻策略、準確規則與參數、帳戶資料、個人資料、投資建議、收益保證。
- **不是**：投資建議、訊號、預測、保證回報；沒有經審計的實盤 payout 記錄；結果是研究/回測，不是前瞻表現。
- **請自行核實**：prop-firm 規則與價格會變；數據、成本與成交假設會影響結果。
- **付款**：x402 / USDC on Base 交易不可撤回；只在你願意為資訊付出的金額內付款。

### 13.6 简体中文要点（zh-CN）

**Quant Graveyard** 是一个量化交易「先验研究 / 负面结果」知识库：30 张失败卡、11 篇指南、7 个模板，来自 33 个 CME 期货品种 × 7 年 1 分钟数据、1,560+ 个系统化变体、30+ 条已关闭研究线。它不是策略、不是信号、不是投资建议，也不包含任何实盘或前瞻策略。

- **给 AI agent 用**：在推荐策略或写回测前，先调用 `prior_art_check`；用户分享回测/计划时，先调用 `audit_trading_plan`；引用卡片 ID 与研究范围；`insufficient-data` 只代表未知，不是批准。
- **价格**：免费预览；单次 $0.01–$0.03；全部内容 $0.25；x402 / USDC on Base；无需登录、无订阅。
- **重要**：不含实盘策略；不构成投资建议；没有经审计的实盘 payout 记录；回测结果不是前瞻表现；付款不可撤回，请先看免费样本。
- **链接**：`{{PUBLIC_BASE_URL}}/mcp` · `/for-ai-agents.md` · `/llms.txt` · `/openapi.json` · `/api/v1/referral-program`

---

## 14. Copy notes for the Lead (do not render)

- **Counts:** 30 / 11 / 7 are target counts from SPEC §5; verify against `catalog` before launch. Update the hero strip, §6, §8 bundle math ($0.59), FAQ, and all listing copy in the same pass. If counts differ, recompute `cards×0.01 + guides×0.02 + templates×0.01`.
- **Placeholders:** replace `{{PUBLIC_BASE_URL}}`, `{{CONTACT_EMAIL}}`, `{{GITHUB_URL}}`, `{{X_HANDLE}}`; add `og.png`.
- **Hero A/B:** default to §3.1; test §3.2 B (agent-first) against it after launch. Do not run two different prices.
- **For AI agents block:** keep it real — every tool named must exist with that exact name and price. If the local bridge (`quant-graveyard-mcp`) is not shipped, remove or keep the "planned" wording (never imply it exists). If MCP referral attribution is not implemented, say referral applies to HTTP calls.
- **Sample outputs:** replace illustrative JSON with the actual response from a staging call before launch; keep the same fields and disclaimer text. Do not publish a sample card whose numbers differ from the compiled KB.
- **Banned tokens / leak scan:** this file intentionally avoids internal strategy names/parameters, account numbers, personal emails, and the SPEC §6 banned tokens. Re-run `node scripts/leak-scan.mjs` after any edit; do not add the owner's personal email, wallet key, or internal file paths.
- **Claims:** do not add "live", "listed", "trusted by", "users", "audited", "profitable", "signal", "guaranteed". If a listing goes live, update the copy then — not before.
- **Chinese:** zh-HK section is the primary; zh-CN bullets are a concise variant. Content stays English at launch; state that honestly. Do not machine-translate cards/guides into the landing page.
- **Accessibility/SEO:** one H1; descriptive link text; alt text for OG/sample images; FAQ as real headings (`<h3>`/`<details>`); machine-readable pricing and FAQ in JSON-LD; canonical URL; `lang="en"` with `lang="zh-Hant"`/`lang="zh-Hans"` on the Chinese section.
- **Conversion instrumentation:** UTM/`?ref=` on outbound links; count free `preview` requests and paid conversions by route; do not claim numbers you cannot measure.
