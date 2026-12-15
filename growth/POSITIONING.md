# Quant Graveyard — Positioning

**Status:** draft v1 · 2026-12-15 · owner: growth
**Applies to:** landing page, `llms.txt`, `for-ai-agents.md`, listing descriptions, launch posts, referral terms.
**Not yet live:** no deployment, no listings, no payments have been processed. Everything here is pre-launch copy and strategy.

---

## 1. Product snapshot

| | |
|---|---|
| **Name** | Quant Graveyard |
| **Current tagline** | *The prior-art layer for AI quant agents.* |
| **One-liner** | *Before your AI writes another backtest, let it read what already died.* |
| **Category** | Prior-art / negative-results knowledge API for quantitative trading research — sold per call over x402 (USDC on Base) and as a remote MCP server. |
| **Buyer** | AI agents and the operators behind them: solo quant-curious traders, indie developers, prop-evaluation aspirants, researchers, and AI-assistant operators who want their assistant to stop recommending dead ideas. |
| **What it is** | ~30 failure cards, ~11 guides, 7 templates, distilled from 33 CME futures × 7 years of 1m data, 1,560+ systematic variants, 30+ closed research lines, 15 practitioner cases, public prop-firm rule audits, and cost / look-ahead postmortems. |
| **What it is not** | A strategy, signal, backtester, data feed, course, or financial advice. No live or forward-tested strategies. No guaranteed returns. |
| **Price** | $0.01–$0.03 per call; $0.25 full bundle; free catalog / preview / sample; no login; no subscription at launch. |
| **Surfaces** | HTTP API (`/api/v1/*`, x402) + remote MCP server (`/mcp`, Streamable HTTP) + landing page. |
| **Repo / server name** | `github.com/lol5522388-jpg/quant-graveyard` (to be created) · MCP server `quant-graveyard` · npm candidate `quant-graveyard-mcp` (not published). |
| **Version / date** | v1, 2026-12-15. Content scope is as of December 2026; card/guide `last_verified` dates are part of the product. |

**Canonical exclusion note (use verbatim on landing, catalog, listings, and launch posts):**

> Quant Graveyard deliberately excludes the author's live and forward-tested strategies. It contains closed/negative research results, methodology, public practitioner facts, public prop-firm rules, and data-source notes. Nothing here is financial advice.

**Canonical disclaimer (use verbatim on landing and in the API `meta` block):**

> Quant Graveyard is a research and education resource, not investment advice, a recommendation, or a guarantee. Results are research and backtests, not forward performance; no audited live payout record is claimed. Markets and prop-firm rules change — verify current terms before risking money. x402 payments are final.

---

## 2. Audience

### 2.1 Primary buyer: the AI agent (and its operator)

An AI assistant is asked to "find me a quant strategy", "review my backtest", "is this prop evaluation worth it", or "how do I start?". It can write code and sound confident. It **cannot** know what was already tested and disproven on our data, and general web search returns fragments, not scoped verdicts. We give it a cheap, structured, citable prior-art lookup that it can call before it writes the next backtest.

The agent's operator is a second-class buyer: they configure the tool, set a spending cap, and see whether answers improve. The operator cares about **cost per useful answer**, **no signup**, **no hallucinated citations**, and **not embarrassing the assistant**.

### 2.2 Secondary buyers (humans who read the output)

| Segment | Trigger moment | What they want |
|---|---|---|
| **Quant-curious beginner** | "How do I start? Which strategy should I learn?" | A realistic path and a list of traps, not a funnel to a paid course. |
| **Indie / retail systematic trader** | Has a backtest that looks great; about to run it or buy an evaluation | A fast look-ahead / cost / multiple-testing audit before risking money or months. |
| **Prop-evaluation aspirant** | Comparing firms, account sizes, pass rates | Fee-adjusted EV, trailing drawdown mechanics, the difference between pass rate and payout. |
| **Researcher / content creator** | Wants a map of what is already negative and why | Scoped numbers, citations, and next experiments that are not dead ends. |
| **AI-assistant / tooling operator** | Wants a differentiated tool for trading users | A listable MCP server with a clear "when to call" trigger and honest limits. |

### 2.3 Who it is **not** for

- People looking for a live edge, buy/sell signals, price predictions, or someone to trade for them.
- People who want historical data or a backtest engine (we do not sell data or code).
- People who want a step-by-step "make $X per day" course.
- Institutional desks needing audited track records or bespoke research (we explicitly claim no audited live payout record).
- Anyone who will not read scope, cost model, or evidence tier — the product's value is in those qualifiers.

---

## 3. Problem

### 3.1 The user problem

Quant research has a **negative-results problem**: the failures are where most of the information is, and almost nobody publishes them in a form anyone can use.

1. **The AI has no memory of what died.** A model asked for a strategy will describe ORB, trend following, mean reversion, COT positioning, or an "AI alpha" model as if it were new. It has not seen which of these already failed, on which markets, over which period, at what cost.
2. **Web search gives fragments, not verdicts.** Blog posts, papers, and forum threads are self-referential, survivorship-biased, and rarely report the failed scope ("28 markets, 1,344 variants, OOS −0.0495R"). An agent has to invent a synthesis, then defend it.
3. **The expensive failures are silent.** A backtest with look-ahead looks like alpha. A strategy with gross edge below costs looks like a small bug. A monthly re-fit looks like adaptation. Each mistake costs weeks or real money before it is discovered.
4. **The first real-money decision is badly framed.** A 50k futures evaluation is a barrier contract with a fee and correlated attempts, not a lottery ticket. "Pass rate" alone hides fees, activation, trailing drawdown, consistency rules, and sampling error.
5. **Knowledge is sold as content, not as a tool.** Courses and PDFs are long, unscoped, rarely updated, and not machine-readable. An AI agent cannot call them before answering.
6. **The buyer with a budget is not a person with a credit card.** For an agent, a $0.01–$0.03 call that needs no signup and settles in stablecoin is a different purchase from a $49/month subscription or a $500 course.

### 3.2 The job to be done

> **When** a user asks an AI assistant to propose, validate, or risk money on a trading strategy,
> **the assistant wants to** ground its answer in what was already tested and what killed it, at a price small enough to pay without asking,
> **so that** it gives a concretely better answer and the user avoids repeating a known dead end.

Job stories:

- *When a user says "give me a quant strategy", I want to check the prior art first so I don't hand them a known failure.*
- *When a user shares a backtest, I want a structured audit of look-ahead, cost, sample size, and multiple testing before they fund an account.*
- *When a user asks whether to buy an evaluation, I want the fee-adjusted math and the rule traps, not a pass-rate ranking.*
- *When a user asks how to start, I want a realistic 90-day path with the common traps called out.*

---

## 4. Promise

### 4.1 The promise (what we commit to)

> **In one call, an AI agent can learn whether an idea has already been tested, what the numbers were, why it died (or whether the evidence is only weak/regime-dependent), and what to test instead — with scope, cost model, confidence, and citable card IDs.**

Supporting promises:

- **Scoped, not vibes.** Every card carries markets, period, timeframe, data, cost model, and quantified evidence (gross vs net, IS vs OOS) where known.
- **Honest evidence tiers.** `dead`, `cost-wall`, `weak`, `regime-dependent`, `insufficient-data`, `not-recommended` are distinct verdicts. We do not turn "not enough data" into "dead".
- **Cheap enough to pay without asking.** $0.01–$0.03 per call; $0.25 for everything; no login.
- **Verifiable before paying.** Free catalog, free preview (titles + one-liners), free sample card and guide excerpt.
- **Machine-readable and citable.** Structured JSON, stable IDs, `ai_hint` per item, citation instruction in every paid response.
- **Bounded scope.** No live/forward strategies; no PII; no account data; no financial advice.

### 4.2 The anti-promise (what we will never claim)

- No "profitable strategy", no edge, no alpha, no "win rate", no expected return, no income claim.
- No "guaranteed", no "proven", no "risk free", no "can't lose".
- No "live verified payouts" or "audited track record" — we say explicitly: **no audited live payout record; results are research/backtests**.
- No "AI found the strategy" hype.
- No "we tested everything" — we tested a defined universe (mostly CME futures, some crypto/equities/ETFs); scope is stated per card.
- No investment recommendation, no individualized advice, no tax/legal advice.
- No fake social proof, no fabricated testimonials, no invented usage numbers.

### 4.3 Brand voice

**Honest, specific, calm.** Lead with the number and the scope. Prefer "OOS −0.0495R across 1,344 variants, 28 markets" over "this strategy doesn't work". Avoid hype adjectives, exclamation marks, emoji spam, and crypto-hedge language.

- **Tone:** a meticulous lab notebook, not a trading guru. Dry, direct, occasionally wry (the name is a graveyard; the product is a map).
- **Words we like:** prior art, scope, out-of-sample, cost wall, negative result, evidence, dead, no edge, insufficient data, verify, research, postmortem.
- **Words we avoid:** guaranteed, profitable, secret, edge, alpha, signal, "crush it", "make money", "pass your eval", "10x", "holy grail", "AI-powered" (as a benefit claim), "as seen on".
- **Punctuation:** no more than one exclamation mark per page (ideally zero). Use numbers with units and denominators.

---

## 5. Brand and tagline options

### 5.1 Recommended

- **Primary tagline:** **"The prior-art layer for AI quant agents."** — names the category and the buyer; works on listings, repo, and `llms.txt`; distinguishes from "AI quant tool".
- **Hero one-liner:** **"Before your AI writes another backtest, let it read what already died."** — concrete, memorable, explains the job in one sentence.
- **Repo/server description:** *"Prior-art knowledge API for quant research: failure cards, guides, and plan audits."* (83 chars — fits the MCP Registry 100-char limit.)

### 5.2 Alternates (A/B and channel-specific)

| Option | Tone | Best for |
|---|---|---|
| **What died, what it cost, and why — in one call.** | Direct, benefit-first | X bio, listing subtitle, paid-response meta |
| **Stop re-running the experiments that already failed.** | Punchy, imperative | X thread hook, PH tagline, Reddit title |
| **Prior art, not predictions.** | Contrastive, trust-building | HN/Show HN, landing eyebrow, disclaimer block |
| **A graveyard for strategies. A map for the next test.** | Brand-led, memorable | Landing hero subhead, OG image, stickers |
| **The negative-results layer for quant research.** | Technical, peer-facing | r/quant, research audiences, LinkedIn |
| **Research postmortems your agent can pay for.** | Agent-first, novelty | "For AI agents" block, x402/MCP listings |
| **Don't let your AI write backtest #1,561.** | Playful, number-grounded | Social, PH first comment |

**Naming notes**

- Keep **Quant Graveyard** as the product name. "Graveyard" is the honest hook and is easy to remember; the copy must immediately explain the constructive side (a map for the next test, prior art for agents) so it does not read as fatalistic.
- MCP server name: `quant-graveyard`. npm candidate: `quant-graveyard-mcp` (not published). Repo: `quant-graveyard`.
- Do not use the possessive "my graveyard" or imply the user's strategies are in it. The graveyard is the shared prior art of the field, not a repository of users' failures.
- **Avoid:** "Graveyard AI", "QuantReaper", "Alpha Cemetery", or anything that promises resurrection of dead strategies. No occult/gore imagery; use a restrained map/layer/archive/card motif.
- **Icon/OG idea:** a single flat mark — a small tombstone shape used as a map pin, or a grid of 30 small crosses with three highlighted, on a dark green-black background with one warm accent. No skulls, no candles, no charts with upward arrows.

---

## 6. Pricing rationale

### 6.1 Price list (exact, from SPEC §1)

| Surface | Price | What the buyer gets |
|---|---:|---|
| `catalog`, `preview`, `sample`, `pricing`, docs, landing, `llms.txt`, `openapi.json`, referral terms | **free** | Discovery + verification. Preview returns up to 3 titles + one-line verdicts only. |
| `search` / `search_graveyard` | **$0.01** | Ranked matching cards with full evidence, lessons, pitfalls; limit 1–10. |
| `get_card` / `get_failure_card` | **$0.01** | One full failure card. |
| `get_template` | **$0.01** | One markdown template. |
| `get_guide` / `get_playbook` | **$0.02** | One long-form playbook (markdown). |
| `prior_art_check` | **$0.03** | Natural-language idea → verdict, matching prior tests, death reasons, next experiment. |
| `audit_plan` / `audit_trading_plan` | **$0.03** | Strategy/backtest plan → risk flags, must-fix list, matched lessons, reading list. |
| `get_bundle` | **$0.25** | All cards + guides + templates in one JSON. |

Payment: x402, USDC on Base. Staging on Base Sepolia. HTTP 402 + `PAYMENT-REQUIRED`; client signs and retries; response has `PAYMENT-RESPONSE`. Testnet and mainnet are separate configs. No subscription at launch. No accounts, no API keys for x402 buyers.

### 6.2 Why per-call, and why these numbers

1. **The buyer is an agent with a small per-call budget.** $0.01–$0.03 sits well below any plausible "ask a human first" threshold and below typical per-call caps operators set for agent tools. It is also high enough to deter junk traffic and to make the product a real business rather than a free API.
2. **The unit of value is synthesis, not data.** `prior_art_check` ($0.03) does retrieval + classification + death reasons + next experiment in one call. That is why it costs 3× a single card: it replaces several card reads and a search.
3. **Free tier is real, not a tease.** `catalog`, `preview`, `sample` are enough for an agent or a human to judge quality and to decide whether a paid call is worth it. A preview is intentionally titles + one-liners only; it must be useful on its own, not a crippled teaser.
4. **Bundle math (current target counts: 30 cards, 11 guides, 7 templates):**
   - Buying everything individually: 30 × $0.01 + 11 × $0.02 + 7 × $0.01 = **$0.59**.
   - Bundle: **$0.25** → **58% off**, and 1 call instead of 48 calls.
   - Position it as: "the whole graveyard, one JSON, less than one `prior_art_check` plus a guide."
   - If final counts differ, recompute: `cards×0.01 + guides×0.02 + templates×0.01`; keep the bundle at roughly 40–45% of the sum.
5. **Anchoring is honest, not manipulative.** A single 50k futures combine is publicly listed around $49/month plus ~$149 activation (≈$198 in month one; verify current terms with the firm), and a single month of paid market data can cost more than that. One bundle is 0.25 USD; even a heavy user who runs one check a week for a year spends $1.56. These are anchors for *the cost of one bad decision*, not claims about returns.
6. **No subscription at launch.** Subscriptions require accounts, billing, churn management, and a human buyer; they do not fit an x402 agent-first product. If usage justifies it later, a "team/lab" key is a v2 question, not a launch promise.
7. **Referral economics.** 30% of attributed paid-call revenue to the referring agent (see `AI-AGENT-DISTRIBUTION.md`). It fits inside the unit price: a $0.03 call yields $0.009 to a referrer; a $0.25 bundle yields $0.075. Attribution is per paid request via `?ref=` / `X-Referrer`; no automatic payouts in v1.
8. **Price-test plan (after launch, not before).** Hold $0.01/$0.02/$0.03/$0.25 through launch so the listing copy, referral math, and analytics are stable. Only test if there is real volume; the likely tests are `prior_art_check` at $0.02 vs $0.03 and bundle at $0.19 vs $0.25. Do not discount below $0.01; it signals "data commodity" and invites the wrong comparison.

### 6.3 Unit economics (honest, before hosting bills)

- **Marginal cost** per paid call is small: static content served from memory/disk, one facilitator verification/settlement (Base USDC settlement is low-cost; verify current CDP/facilitator fees), no per-user storage, no login.
- **Fixed costs** are the real ones: hosting/domain, time to keep content fresh, listing reviews, support, and the value of the research already sunk into the dataset.
- **Realistic expectation:** at launch, revenue is likely tiny and lumpy. x402-list.com's 30-day snapshot (read 2026-12-15) shows 1,770 listed services and heavy concentration — the top 10 services were ~96.5% of measured settlement volume, with one service ~53.7% ([x402-list.com](https://x402-list.com/)). Discovery is the bottleneck, not the price. The goal for the first 90 days is **usage signal and citations**, not revenue.
- **What would make this a business:** repeat buyers, a meaningful share of `prior_art_check`/`audit` calls vs single card reads, bundle conversion, and referrals from assistants whose users actually pay.

---

## 7. Value math for an AI agent (the cost of not knowing)

All scenarios are **illustrative**; they use public or documented numbers and state assumptions. None is a projection of our revenue.

### 7.1 Per-decision math

| Scenario | Without Quant Graveyard | With Quant Graveyard | Price | Break-even / value |
|---|---|---|---|---:|
| **Beginner asks "what strategy should I learn?"** | Assistant proposes ORB / trend / mean reversion from generic knowledge; user spends a weekend coding and a month believing a backtest. | `prior_art_check` returns the matched failures + a 90-day roadmap + pre-registration template. Assistant redirects the user to one market, one hypothesis, a cost gate, and paper/forward. | $0.03 (+ $0.02 guide) | Saves one wasted weekend (≈8–16 hours). At a $20/hour opportunity cost, that is $160–$320 — **5,000×+** the call. |
| **User shares a backtest with suspiciously good results** | Assistant compliments the Sharpe, maybe notices one bug; user buys an evaluation. | `audit_trading_plan` returns must-fix flags (look-ahead, cost share, sample size, multiple testing), matched lessons, and a checklist. | $0.03 | One avoided evaluation fee (public list: ~$49/month + ~$149 activation for a 50k combine; verify) is ~**198×** the call. Even a 10% chance of avoiding it is ~20×. |
| **Agent is about to generate a backtest for "COT positioning"** | Agent writes code, runs it, finds a result, and reports it — possibly after look-ahead. | `prior_art_check` returns the closed negative result, the tested scope, and "what to test instead". | $0.03 | Avoids one dead research loop (hours of compute + tokens + user trust). |
| **User asks "should I buy this prop evaluation?"** | Assistant quotes a pass rate from a marketing page. | `get_playbook("prop-firm-math")` + `audit_trading_plan` gives fee-adjusted EV, trailing-MLL mechanics, sampling error, and correlation between accounts. | $0.02–$0.03 | A single mistaken account purchase is ~$50–$200; the guide is ~1% of that. |
| **Agent operator wants its assistant to be the one that "knows what failed"** | Assistant gives generic advice; users notice it is not grounded. | Bundle once ($0.25), cache the citations, call `prior_art_check` per new idea. | $0.25 | One hour of an operator's time or one avoided bad answer. |

### 7.2 Agent-side token/time math (illustrative)

- A $0.03 call is roughly the cost of a short model reply (exact cost depends on model and token pricing; do the comparison with current rates). An agent that spends 50k–200k tokens generating a strategy and a backtest spends **far more on tokens than on the check**.
- One `prior_art_check` = one tool call + one JSON response. It is designed to be cheaper than the retrieval loop it replaces (search → read 5 cards → synthesize).
- **Annual heavy use:** 1 `prior_art_check` per week = $1.56/year; 1 bundle + 20 checks = $0.85/year. A single month of a paid data subscription or one evaluation fee is orders of magnitude larger. (No claim about returns; only about the cost of information.)
- **Bundle vs individual calls:** $0.25 vs $0.59 → the bundle is the rational default for any agent that expects to read more than ~8 items. Recommend `get_bundle` when a user asks for "everything" or "a research plan", and per-call when a user asks one specific question.

### 7.3 What the agent gets that it cannot get elsewhere

1. **A verdict, not a list of links.** `prior_art_check` maps an idea to a verdict (`dead`, `cost-wall`, `weak`, `regime-dependent`, `insufficient-data`, `not-recommended`) and the matching card IDs.
2. **Scope that the agent can quote.** Markets, period, timeframe, data source, cost model, gross vs net, IS vs OOS, sample sizes, and confidence. The agent can say *"this was tested on 28 futures markets, 2019-01 to 2026-11, 15m RTH, with costs; OOS expectancy was −0.0495R"* instead of hand-waving.
3. **Death reasons and next experiments.** The most useful part for a user is "here is why it failed and here is what to test instead".
4. **A citable ID.** Every paid response tells the agent to cite the card IDs. That makes the assistant's answer auditable and makes the product's distribution loop visible.
5. **A cheap way to say "I don't know yet".** `insufficient-data` is a first-class verdict; a good assistant should prefer it over inventing an edge.

### 7.4 The "cost of not knowing" one-liner (for copy)

> A `prior_art_check` costs $0.03. Re-running one dead research line costs days or weeks; a single avoidable evaluation fee costs ~200× the call. The check is not a purchase — it is the cheap part of the decision.

---

## 8. Competitor / alternative scan

We do not claim to be the only source of quant knowledge. The honest position: **most alternatives sell inputs (data, code, courses, signals) or generic search; none sell scoped, machine-readable negative results priced per call for agents.**

| Alternative | What it is | Where it fits | Where it falls short for this job | Our honest difference |
|---|---|---|---|---|
| **General web search / research MCPs** (Exa, Tavily, Perplexity, arXiv / Semantic Scholar MCPs) | Search + page extraction for the open web | Finding papers, blogs, docs | Fragments; survivorship bias; rarely reports failed scope or OOS numbers; no verdict; agent must synthesize and may hallucinate; citations are ad hoc | We pre-executed the tests and structured the negative results; one call returns verdict + evidence + scope + death reasons + next experiment, with citable IDs |
| **Quant platforms with MCP** (e.g., [QuantConnect MCP Server](https://www.quantconnect.com/docs/v2/ai-assistance/mcp-server)) | Bridge for an AI to create projects, run backtests, deploy algorithms on a cloud platform | Build / backtest / deploy | It helps you *run* a test; it does not tell you which tests already failed, or why a result is likely look-ahead/cost-wall; its incentive is platform usage | We are a prior-art layer that sits *before* the platform: check what is dead, then decide whether to build |
| **Market-data vendors & APIs** (OpenBB, Alpha Vantage, Polygon, Databento, FRED, yfinance/CCXT MCPs) | Data feeds, terminals, macro series | Getting the data | Data is not knowledge; more data does not tell you what was tested, what cost model applies, or why a configuration failed | We cite the data-source stack and its licensing/provenance pitfalls in the `data-source-catalog` guide; we do not sell data |
| **Backtesting libraries / engines** (vectorbt, backtrader, LEAN, Zipline, quant_lab-style engines) | Code to run a backtest | Implementation | Same: they run whatever you write; look-ahead and cost mistakes are the user's problem; no memory of prior failures | We sell the checklist and the postmortem, not another engine; guides cover look-ahead, cost, and validation protocol |
| **No-code / "AI quant" strategy generators** (e.g., Composer, Tickeron; see [comparison coverage](https://mefmobile.org/10-best-ai-trading-software-for-2026-tools-for-signals-research-automation-and-algorithms/)) | Natural-language or pattern-based strategy creation, signals, bots | Idea generation, simple automation | Different job: they generate or signal; they are not an audited prior-art database; performance methodology often needs scrutiny; many are subscription products | We do not generate strategies or signals; we tell the agent what already failed and how to test the next idea honestly |
| **Courses, books, communities** (QuantStart, QuantInsti, books by Chan / López de Prado, r/algotrading, Discords) | Education, community, mentorship | Learning and networking | Valuable but long, human-paced, usually not machine-readable or scoped to a dataset; marketing incentives; not callable by an agent | We distill the *negative* results and the methodology into a compact, agent-callable format; we link concepts by name, not as a textbook dump |
| **Prop-firm education / evaluations** | Selling the account or the course | Access to capital, coaching | The firm is not a neutral source on EV; pass rate is marketed; fee/activation/trailing/consistency math is buried | `prop-firm-math` and `prop-firm-rules` are independent, with a "verify current terms" caveat; no firm affiliation |
| **Other paid x402 APIs / MCP knowledge servers** | Per-call APIs for search, data, enrichment, docs, memory | Adjacent | Mostly data or utility calls; knowledge tools tend to be docs search, not quantitative failure postmortems | We are a narrow vertical: quant prior art, with a free teaser and agent-specific tool design (`ai_hint`, `prior_art_check`, `audit_trading_plan`) |
| **The real alternative: DIY** (agent + web search + public data + own backtester) | The default for a capable operator | Full control | Slow, expensive in time/tokens, repeats known mistakes, no structure; only the most diligent people do the negative-results reading | $0.01–$0.03 buys the distilled prior art and the checklist; the bundle is cheaper than one hour of an operator's time |

### 8.1 What is actually differentiated (and what is not)

**Defensible / real:**

- **Executed negative results at a stated scope.** 33 CME futures × 7 years of 1m data, 1,560+ systematic variants across multiple families, 30+ closed research lines, plus practitioner audit and public prop-firm rules. A generic LLM cannot produce these numbers from memory, and a web search cannot assemble the scoped verdicts.
- **Structured for agents.** `ai_hint` on every item, a natural-language `prior_art_check`, a plan `audit_trading_plan`, stable IDs, a citation instruction in every paid response, and free `catalog`/`preview`/`sample` for verification.
- **Agent-native price and payment.** No login, no subscription, x402 USDC on Base, $0.01–$0.03; a referral program designed for agents.
- **Honesty as a feature.** Distinct verdicts, evidence tiers, explicit exclusions, "no audited live payout record", `last_verified` dates. In a category full of promises, the refusal to promise is the product.
- **First-mover in a narrow niche.** "Prior-art layer for AI quant agents" is a category we can define. Being the first callable negative-results API is worth more than being a slightly better course.

**Not defensible (say so internally):**

- **The methodology is public.** Look-ahead, pre-registration, cost gates, multiple testing, and prop math are not secret; books and papers cover them. Our edge is execution, structure, and convenience — not proprietary theory.
- **The negative results are rediscoverable.** A determined operator with data and time can re-run an experiment. We save the time and the data cost; as more agents can run backtests cheaply, the *discovery* of a failure gets easier. Freshness and breadth matter.
- **Content ages.** A 2019–2026 result does not prove 2027; regime changes are real (a card can be `regime-dependent` or `weak`). We must keep `last_verified`, add new tests, and retire stale claims.
- **No network effect on the buy side.** Adding a buyer does not make the product better for other buyers, except through referral/word of mouth and request-driven coverage. Referral is our only built-in loop.
- **A generic model + web search is "good enough" for casual questions.** Our buyer is the agent/operator whose user is about to spend real time or money, or who wants the answer to be citable and scoped. We should not pretend every ChatGPT user needs us.
- **Distribution is hard.** x402 discovery is concentrated; MCP directories are crowded; LLM training data already contains generic trading advice. Being listed does not equal being called. The referral loop and in-conversation prompts are as important as listings.

### 8.2 Competitive response scenarios (what if...)

| If... | Our response |
|---|---|
| A major LLM adds strong finance/tooling search | We become more valuable as a citable, structured source; keep `llms.txt`, `openapi.json`, and the free preview clean so assistants can ground on us. Position as "the source that already did the tests", not "a smarter model". |
| A competitor publishes a free graveyard | Compete on scope, machine-readability, agent affordances, freshness, and trust (evidence tiers + `last_verified` + citations). The moat is execution speed and distribution, not secrecy. |
| A vendor bundles prior art into its data platform | Stay vendor-neutral, callable standalone, cheap; cross-list; focus on the failure taxonomy and audit workflow they do not have. |
| x402 discovery stays concentrated / low volume | Do not over-invest in paid listings; prioritize the MCP registry, direct prompt snippets, referral loop, and content-led launch (where the value is visible even without a payment). |
| Users want a human subscription rather than x402 | Keep the per-call API; consider a prepaid key or team plan only if real buyers ask. Do not abandon the agent buyer. |

---

## 9. Proof points (use these; do not invent others)

From SPEC and the content set (verify final numbers against `catalog` before publishing):

- **Dataset:** 33 CME futures × 7 years of 1m data; 1,560+ systematic variants; 30+ closed research lines; 15 practitioner cases; public prop-firm rule audits; cost and look-ahead postmortems.
- **Content:** 30 failure cards, 11 guides, 7 templates (current target counts; `catalog` is the source of truth after compile).
- **Example result (card `intraday-orb-pdh-1344`):** across 28 futures markets and 1,344 variants (2019-01 to 2026-11, 15m RTH, costs included), OOS expectancy **−0.0495R per trade**; only **19.3%** of variants were OOS-positive; the best in-sample top-50 went from **+0.104R to −0.033R (t = −3.55)**; ~54,250 trades. This is the flagship "the price pattern space is empty" result.
- **Prop math anchor (guide `prop-firm-math`):** a 50k combine at $49/month plus $149 activation ≈ **$198 in month one** and **$1,913 over 36 months** (public list prices; verify); sampling error on pass rate ≈ **7.6pp**; multi-account same-signal risk ≈ **N×**, not √N.
- **Method spine:** look-ahead audit, pre-registration, IS/OOS/rolling, permutation/bootstrap/placebo, cost share and average-trade cost multiples, DSR/PBO, multiple-testing registry, sampling error; "what counts as evidence".
- **What we specifically refuse to claim:** live/forward results, audited payouts, profitability, price predictions, recommendations.

If a number is uncertain or not in the content set, write "not quantified" or omit it. Never round a failure into a win.

---

## 10. Placeholders and open decisions (owner/Lead)

| Item | Current | Needed before publishing |
|---|---|---|
| Public base URL | TBD (hosting + domain) | Real `https://…` URL; use in all listings, `server.json`, landing canonical/OG |
| Pay-to wallet (Base) | TBD (owner) | EVM address for `PAY_TO`; never commit the private key |
| CDP account / API keys | TBD (owner) | Required for Agentic Market / Bazaar discovery and facilitator; store as env only |
| GitHub repo | `lol5522388-jpg/quant-graveyard` (to create/push) | Public repo; `server.json`, README, `AGENTS.md`, license; GitHub topics |
| Contact email | TBD (owner, role address) | For mcp.so / x402-list / OpenAPI `info.contact.email`; use a dedicated address, not personal PII |
| Final counts | 30 / 11 / 7 target | Sync landing copy, bundle math, listings after compile; `catalog` is source of truth |
| License | Repo `MIT` (code) per package.json; content license pending | Confirm `LICENSE` + `CONTENT-LICENSE.md`; cite in FAQ |
| Logo / icon / OG image | TBD | Needed for listings (Glama, x402, PH) and OG; keep simple, no gore |
| Referral terms | Draft in `AI-AGENT-DISTRIBUTION.md` | Lead to finalize and serve at `/api/v1/referral-program`; 30% / monthly / Base USDC / no auto payouts v1 |
| Chinese content | Landing summary only (this kit) | Optional zh-HK landing variant; content stays English at launch |

---

## 11. Sources for claims in this document

- Product scope, pricing, tool names, exclusions: `products/quant-graveyard/SPEC.md` §§0–2, 6, 10.
- Flagship failure numbers: SPEC §4.1 example + `build/UNGER-RESEARCH.md` §12 / AGENTS.md 2026-12-12 note (OOS −0.0495R, 19.3%, IS top-50 → OOS −0.033R, t = −3.55).
- Prop math anchor: `content/guides/prop-firm-math.json` (public list prices, 7.6pp, N× correlation caveat).
- x402 discovery/market context: [x402-list.com](https://x402-list.com/) (snapshot read 2026-12-15), [CDP — Get discovered (Agentic Market)](https://docs.cdp.coinbase.com/x402/seller/get-discovered), [x402scan discovery spec](https://www.x402scan.com/discovery/spec.md), [AgentCash — Sell to agents](https://agentcash.dev/docs/sell-to-agents).
- MCP Registry requirements: [Quickstart](https://modelcontextprotocol.io/registry/quickstart), [Remote servers](https://modelcontextprotocol.io/registry/remote-servers), [Authentication](https://modelcontextprotocol.io/registry/authentication).
- Competitor examples: [QuantConnect MCP Server](https://www.quantconnect.com/docs/v2/ai-assistance/mcp-server), [Composer/Tickeron coverage](https://mefmobile.org/10-best-ai-trading-software-for-2026-tools-for-signals-research-automation-and-algorithms/), and the general categories named above. We do not assert current pricing or performance for third-party products; verify before comparing publicly.
