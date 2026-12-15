# Launch Posts & Community Copy

**Status:** draft v1 · 2026-12-15 · owner: growth
**Do not post yet.** Everything here assumes the Lead has confirmed: public URL live, a real mainnet x402 payment settled, free preview/sample working, and the key listings approved. Posting before the URL works is the fastest way to burn a launch.

**Voice rules** (from `POSITIONING.md`): honest, specific, calm. Lead with a number and a scope. No hype, no "guaranteed", no "profitable", no "signal", no fake social proof. Disclose that you built it. Cite sources/limits.

**Banned content in every post:** live/forward strategies or their parameters, account numbers, personal emails, the banned percentage token from SPEC §6 (do not use that number anywhere; the referral rate is 30%), hyphenated risk compounds (the leak scanner looks for the API-key prefix pattern), the internal codenames listed in SPEC §6, and any claim that a listing is live until it is.

**Placeholders:** `{{URL}}` = `{{PUBLIC_BASE_URL}}`; `{{GITHUB_URL}}`; `{{CONTACT_EMAIL}}`; `{{X_HANDLE}}`.

---

## 0. Sequencing (why this order)

| When | What | Why |
|---|---|---|
| T–7 to T–1 | Finalize product: live URL, real x402 payment, free preview/sample, `/llms.txt`, `/for-ai-agents.md`, `/openapi.json`, catalog counts; submit core listings (MCP Registry, Glama, x402scan, Agentic Market/Bazaar, x402-list, mcp.so) | Listings need a working URL; some take days to review. A launch post whose link is dead or whose paid call fails wastes the one shot. |
| T–2 | Soft launch: 5–10 friendly operators/reviewers; ask for **feedback**, not reviews; test the agent flow end-to-end | Find broken prompts, slow 402 flow, unclear copy before public traffic. |
| T (launch day, morning ET / evening HKT) | X thread + LinkedIn + Show HN (post early US morning) + Indie Hackers | English technical audience; HN rewards a real, working tool. |
| T+1 to T+3 | Reddit **only if rules allow** (r/algotrading research post; ask r/quant mods first); Product Hunt (schedule, follow rules); Chinese posts (Xiaohongshu, WeChat, X zh) | Stagger so you can respond to comments and don't look like a link blitz. |
| T+7 to T+30 | Follow-up: metrics post, "what we learned" note, answer questions; second-tier listings (nohumans, true402, Agent402, mcpservers.org, mcp.directory) | Compound learning; no repeated reposting. |

**Golden rules:** one launch per platform; respond to every comment with data; never ask for upvotes; never use alt accounts; never cross-post the same text to subs that ban promotion; if a mod says no, accept it. `verify` the current rules of each community before posting — they change.

---

## 1. X / Twitter thread (English)

*Attach: one OG image or a 4-panel image (hero line, the ORB numbers, what's inside, price/agent block). Link in the final post only — keep the thread readable without the link.*

**1/**
I spent two months testing systematic trading ideas the way I wish someone had told me to: assume it's dead until proven otherwise.

33 CME futures. 7 years of 1m data. 1,560+ variants. 30+ closed research lines.

Most of it failed. I wrote down why.

**2/**
The headline result: the simple 15m opening-range / prior-day-high breakout family across 28 futures markets and 1,344 variants had:
• OOS expectancy −0.0495R per trade
• only 19.3% of variants OOS-positive
• best in-sample top-50: +0.104R → −0.033R OOS (t = −3.55)

That's not "ORB is bad". It's "this pattern space is empty for this universe and cost model".

**3/**
Other things that died in the data: COT positioning factors (3 pre-registered tests, all negative), value-area location filters, crypto funding carry, FX intraday momentum, spectral-entropy breakout filters, cross-market lead-lag, monthly re-fitting, orderflow proxies, LLM direction forecasts.

Some are `dead`. Some are `cost-wall` (gross edge, negative net). Some are `weak` or `regime-dependent`. Some are `insufficient-data` — and I say so instead of pretending.

**4/**
The failures are the product. So I built a knowledge layer for agents:

Quant Graveyard — prior art for quant research.
30 scoped failure cards · 11 guides · 7 templates.
Markets, period, cost model, OOS numbers, death reasons, lessons, and what to test instead.

**5/**
It's callable, not just readable.

Remote MCP server + HTTP API. An AI agent can run `prior_art_check` on a strategy idea before writing the backtest, or `audit_trading_plan` before a user risks money.

Free `catalog` / `preview` / `sample` first.

**6/**
Pricing is agent-sized: $0.01–$0.03 per call, $0.25 for the whole bundle. No login, no subscription, no API key: x402 in USDC on Base.

There's a 30% referral share for agents/operators who send paid calls. Details in docs.

**7/**
The guides are the part I'd actually pay for, if I hadn't written them: look-ahead audit, validation protocol, cost & capacity, AI-agent failure modes, beginner 90-day roadmap, prop-firm math (trailing drawdown, fees, payout net — why pass rate ≠ payout), prop rules, practitioner cases, data sources, execution/ops, taxonomy.

**8/**
What this is NOT:
• not a strategy, signal, or prediction
• not a data feed or backtester
• not financial advice
• no live/forward-tested strategies included
• no audited live payout record claimed

Results are research/backtests with a stated scope. Verify prop-firm rules with the firm.

**9/**
Why "graveyard"? Because the negative results are where the information is.

A graveyard is also a map: 30 markers of what not to dig up again, so the next test starts from evidence.

I'd rather an AI assistant say "this was tested and failed, here's the scope" than invent backtest #1,561.

**10/**
If you run an AI assistant for traders — or you're just done re-running dead ideas:

Free sample, catalog and preview: {{URL}}
MCP: {{URL}}/mcp
Docs for agents: {{URL}}/for-ai-agents.md

Feedback welcome. I'll answer questions here all day. /end

**Thread notes:**
- Post 2 numbers are from the `intraday-orb-pdh-1344` card; verify against the compiled KB.
- Keep the link in #10 only; quote-tweet the thread later if needed. No engagement-bait ("like if…", "RT to win").
- Do not post the thread more than once; pin it.
- If you have a screenshot of the sample card or the agent dialogue, use it in #4 or #5 (redact any real chat/user data).

---

## 2. LinkedIn (English)

*Personal profile post, 300–420 words. Attach the OG image; put the link in the first comment and the body if LinkedIn allows (some accounts get reach penalties for outbound links; the comment is acceptable if disclosed).*

---

I spent two months running something close to a negative-results lab for quantitative trading. Then I turned it into a product for AI agents.

The uncomfortable finding: most AI assistants are very good at writing backtests and very bad at knowing which ones already failed. Ask for a strategy and you'll get a confident answer — ORB, trend following, COT positioning, a "regime filter". What you usually won't get is the scope: *which markets, which period, what cost model, what out-of-sample result*.

Some examples from the dataset:

• A 15m opening-range / prior-day-high breakout study across 28 futures markets and 1,344 variants: out-of-sample expectancy −0.0495R per trade; only 19.3% of variants positive out of sample; the best in-sample variants flipped from +0.104R to −0.033R.
• Three pre-registered COT positioning tests on 26 commodity futures: all negative, |t| ≤ 0.63.
• A prop-firm reality check: a 50k combine at $49/month plus $149 activation is ~$198 in month one and ~$1,913 over 36 months (public list prices; verify), and pass-rate sampling error is around 7.6pp. Pass rate is not payout.

So I built **Quant Graveyard** — a prior-art knowledge layer for quant research. It's not a strategy, a signal, or financial advice. It's 30 scoped failure cards, 11 methodology guides and 7 templates, with markets, period, cost model, evidence, death reasons and "what to test instead".

What makes it different: it's built to be *called by an agent*. Remote MCP server (Streamable HTTP) and HTTP API; a natural-language `prior_art_check` and an `audit_trading_plan`; free `catalog` / `preview` / `sample` so you can verify quality before paying; then $0.01–$0.03 per call, or $0.25 for everything, paid in USDC on Base via x402. No login, no subscription.

The honest limits: results are research and backtests, not forward performance; no audited live payout record is claimed; live and forward-tested strategies are deliberately excluded; most tests are CME futures over 2019–2026; prop rules change and should be verified with the firm.

If you run an AI assistant for traders, or you're building tooling for research, the free sample and docs are here: {{URL}}

Feedback — especially "this would be more useful if…" — is welcome.

---

**Alt version (shorter, 180 words):**

> AI assistants are great at writing trading strategies and terrible at knowing which ones already died. I built the missing memory layer: Quant Graveyard.
>
> Two months of closed research — 33 futures markets, 7 years of 1m data, 1,560+ variants, 30+ closed lines — distilled into 30 scoped failure cards, 11 guides and 7 templates. For example: 1,344 ORB/prior-day-high variants across 28 futures markets → OOS expectancy −0.0495R, 19.3% OOS-positive, best in-sample variants flipped negative out of sample.
>
> It's callable by agents: remote MCP + HTTP, free preview, $0.01–$0.03 per call or $0.25 for the bundle, USDC on Base via x402. It is not a strategy, signal, or financial advice; no live strategies are included; no audited live payout record is claimed.
>
> Free sample: {{URL}}
>
> I'd love feedback from people who build research agents or teach quant.

---

## 3. Reddit — r/algotrading

**Read the rules first.** r/algotrading restricts self-promotion; product posts are commonly removed. The compliant path is a **substantive research post** with disclosure, where the tool is secondary. Before posting: check the sidebar/wiki and recent removals, and if in doubt message the mods asking whether a research write-up with a disclosed tool link is allowed. Do not use an alt account. Do not link-drop. Do not post the same thing twice. (`verify` current rules; community reports in 2026 say self-promo is restricted.)

**Title (research-first):**
> What 1,560 failed systematic tests taught me about look-ahead, costs, and "just one more variant" (and a negative-results database I built)

**Body (text-only; disclosure up front):**

> Disclosure: I built the tool at the end of this post. The research below is mine and I'm happy to be told where it's wrong. I'm not selling signals, a strategy, or returns.
>
> Over about two months I ran 1,560+ systematic variants across 33 CME futures (7 years of 1m data, RTH aligned, costs included), plus some crypto/equity/small-market studies. 30+ research lines closed. Most of it failed. A few things I learned the hard way:
>
> **1. The best in-sample variant usually doesn't survive.** The clearest example: 15m opening-range / prior-day-high breakouts on 28 futures markets, 1,344 variants. Out-of-sample expectancy was **−0.0495R per trade**; only **19.3%** of variants were OOS-positive; the top-50 in-sample variants went from **+0.104R to −0.033R** (t = −3.55). The whole price-pattern space was empty for that universe and cost model.
>
> **2. Gross edge is not net edge.** A surprising number of ideas had positive gross expectancy and negative net after 2 ticks + $2.50-ish round trips. Before optimising, compute average trade in R and divide by round-trip cost. If it's below ~2–3×, you're polishing a cost wall.
>
> **3. Look-ahead hides in the boring places.** Same-bar fills and trailing stops, an opening range that includes the breakout bar, a same-day filter using the close, RTH windows aligned to the wrong session — each one can turn a negative into a beautiful equity curve. I still keep a bug version of one study to remind myself.
>
> **4. Multiple testing is a tax, not a nuance.** The more variants you try, the more your "best" is a selection artifact. Keep a count of tests. Split IS/OOS before you look. Add a placebo/permutation. Check ex-top-5% concentration.
>
> **5. Prop evaluations are barrier contracts with fees.** A 50k combine at $49/month plus $149 activation is ~$198 in month one (public list prices; verify). Model single-account P(pass)/P(blow), expected attempts, and net payout after consistency rules. Pass rate alone tells you almost nothing; sampling error on a pass rate can be ~7.6pp, and multiple accounts on the same signal are near-correlated.
>
> **6. Some things are just unknown.** I have results that are `weak`, `regime-dependent`, or `insufficient-data` (not enough history/L2/options data). Calling those "dead" would be as dishonest as calling them "working".
>
> I wrote this up as a structured knowledge base so an AI agent (or a human) can check prior art before writing the next backtest: 30 failure cards, 11 methodology guides, 7 templates. Free preview/sample, and an MCP server + HTTP API if you want an assistant to call it ($0.01–$0.03/call; $0.25 bundle; x402 USDC on Base). No login. URL: {{URL}} — docs: {{URL}}/for-ai-agents.md
>
> Not financial advice; results are backtests, not forward performance; no audited live payout record is claimed; live strategies are excluded. I'm not claiming this is the only way to do research — I'd rather hear what you'd add or where the analysis is weak.

**Comment strategy:** answer data questions with numbers; don't argue with "another paid tool" — say "fair, the free sample/preview is there to judge; the paid part is the synthesis". If a mod removes it, do not repost; ask why and accept.

**If self-promo is not allowed at all:** post the research write-up without the product/link (or with a one-line "I can share the resource in DM if mods allow"); mention the tool only if someone asks. Use the "no-link version" by removing the paragraph starting "I wrote this up…" and the URL. Do not DM people unsolicited.

---

## 4. Reddit — r/quant

**Assume no promotion.** r/quant is technical and enforces norms even where written rules are silent. Do **not** post a launch thread or a link. Options, in order of preference:

1. **Don't post.** Use r/algotrading/HN/IH instead. r/quant is a small, high-signal audience that is easy to annoy.
2. **Ask the mods first** (modmail) whether a methodology discussion post (no link, disclosure, tool mentioned only if asked) is acceptable.
3. If explicitly allowed, post a technical question/discussion, not an ad:

> **Title:** How do you avoid turning a negative result into a "maybe with one more filter"? (negative-results practice)
>
> **Body:** I've been closing out a systematic research log — 33 futures markets, 7 years of 1m, 1,560+ variants, 30+ lines closed — and the hardest part is not the testing; it's the discipline of stopping and writing down what died, the scope, and the cost model, so I don't re-run it in six months. I've been keeping a `verdict` per line (`dead`, `cost-wall`, `weak`, `regime-dependent`, `insufficient-data`) with an explicit "what to test instead". Curious how others here structure negative results and whether you keep a "killed" ledger. (I also packaged my own as a prior-art database for agents; disclosed, not linking unless mods are okay with it.)

**Never:** link-drop, DM mods with the link, use a new account, or argue with "no promotion" comments.

---

## 5. Hacker News — Show HN

**Rules:** Show HN must be something you made, with something people can use/see; no vote solicitation; no reposting every few hours; be present in comments. Post US morning (roughly 8–11am ET) on a weekday; don't post at the same time as other channels. Only post when the link works without a login and the free path works.

**Title (≤80 chars):**
> Show HN: Quant Graveyard – prior-art knowledge for AI quant agents

**Alternates:**
> Show HN: A prior-art API for AI quant agents (1,560 failed tests, 30 cards)
> Show HN: What 1,560 failed quant tests taught us – callable by AI agents

**Body / first comment (post as a comment or text; HN "Show HN" can be a link post with a first comment):**

> **What it is:** Quant Graveyard is a prior-art knowledge base for quantitative trading research: 30 scoped failure cards, 11 methodology guides and 7 templates. It's both a human-readable site and an API/MCP server that AI agents can call before recommending or reviewing a trading strategy.
>
> **Why I built it:** I ran 1,560+ systematic variants across 33 CME futures (7 years of 1m data), closed 30+ research lines, and realized the negative results were the most useful thing I had — and the easiest to lose. When I asked AI assistants to help with strategies, they had no memory of any of it. Answering "what already failed, at what scope and cost" seemed like a good job for a tool call.
>
> **What's in it:** e.g. 15m ORB/prior-day-high breakouts across 28 futures markets, 1,344 variants, OOS expectancy −0.0495R per trade, 19.3% OOS-positive, best in-sample variants flipped from +0.104R to −0.033R out of sample. COT positioning tests (3 pre-registered, all negative). Value-area filters, crypto funding carry, FX intraday momentum, orderflow proxies, LLM direction forecasts, prop-firm fee/payout math, a look-ahead audit, validation protocol, cost & capacity, data-source catalog, 15 public practitioner cases.
>
> **How it works:** Remote MCP server (Streamable HTTP) + HTTP API. Free `catalog`/`preview`/`sample`. Paid calls are $0.01–$0.03, or $0.25 for the full bundle, over x402 (USDC on Base) — no login, no API key, no subscription. There's a 30% referral share for agents/operators (manual payouts in v1). The free preview + sample exist so you can judge before paying.
>
> **Honest limits:** these are research and backtests, not forward performance; no audited live payout record is claimed; live and forward-tested strategies are deliberately excluded; most tests are CME futures 2019–2026; prop-firm rules change (verify with the firm); `insufficient-data` is a real verdict, not a backdoor "maybe".
>
> **What I'd like feedback on:** (1) is "prior-art lookup for AI agents" a useful shape, or should it be a different call? (2) the pricing (is $0.25 bundle / $0.03 check right for agents?); (3) the honesty of the verdict taxonomy; (4) anything in the methodology you'd challenge.
>
> Free sample: {{URL}}/api/v1/sample · Agent docs: {{URL}}/for-ai-agents.md · MCP: {{URL}}/mcp

**HN notes:**
- Don't use "Show HN" if the page is behind a waitlist or the paid path is broken; the free sample must work.
- Expect "why would anyone pay for negative results?" — answer with the scope and the time saved, not defensiveness.
- Don't ask friends to upvote or comment ("we're on HN, please upvote" is a violation and detectable).
- Reply to criticism of the data with the card IDs/scope; admit limits.

---

## 6. Indie Hackers

**Title:** I turned 1,560 failed quant tests into a prior-art API for AI agents (and what I learned building it)

**Body:**

> **What I built:** Quant Graveyard — 30 scoped failure cards, 11 guides, 7 templates for quant research, exposed as a remote MCP server + HTTP API, with a free preview and per-call x402 payments ($0.01–$0.03, $0.25 bundle).
>
> **The "why":** I'm not a great trader; I'm decent at running experiments and writing down what failed. Over ~2 months I ran 1,560+ systematic variants across 33 CME futures (7 years of 1m data), closed 30+ lines, and audited 15 public practitioner cases and prop-firm rules. The negative results piled up. A friend asked "can't an AI just do this?" — and the answer was: an AI can write the backtest, but it has no idea what's already been tested. The graveyard is the missing memory.
>
> **What's different:** most "AI + trading" products sell strategy generation or signals. This sells prior art and refusal: a verdict (`dead`, `cost-wall`, `weak`, `regime-dependent`, `insufficient-data`, `not-recommended`), the scope, the numbers, death reasons, and next experiments. It's deliberately not a strategy; live/forward strategies are excluded; no audited live payout record is claimed.
>
> **The agent-first bet:** the buyer is an AI agent or its operator, so: no login, no subscription, free `catalog`/`preview`/`sample`, and a price low enough to pay without asking. The tool descriptions say *when* to call; the responses ask the agent to cite card IDs. The open question is whether agents/operators will actually pay for prior art, and how they discover it.
>
> **What has been hard (honest):**
> - Writing down failures neutrally is harder than writing up winners; scope and cost model matter as much as the number.
> - Distribution for MCP/x402 tools is crowded and concentrated; being listed is not being called. The referral program (30% of attributed paid calls, monthly USDC, manual in v1) is an attempt to build a loop.
> - Picking a price for agents when a "call" is $0.03 and a bundle is $0.25; I'm anchoring against the cost of one wasted research week or one evaluation fee (~$50–$200), not against a data subscription.
> - Sanitization: the product must never leak live strategy details or PII; every item is written to a strict schema and leak-scanned.
>
> **Next:** get the first 10 paying calls, learn which call (check vs audit vs bundle) people actually want, and improve the guides from questions. If you run an agent for traders, I'd love to know what would make you connect it — and what would make you unplug it.
>
> Link: {{URL}} (free sample: {{URL}}/api/v1/sample; agent docs: {{URL}}/for-ai-agents.md). Feedback welcome.

**IH notes:** participate in other threads; don't only post your own link; respond to comments; don't use IH as an upvote farm.

---

## 7. Product Hunt

**Prereqs:** product live and usable; PH account for the maker; schedule the launch (PH allows scheduling; verify current process); no incentivized upvotes/comments; be present all day; disclose affiliation in the maker comment.

**Name:** Quant Graveyard
**Tagline (≤60 chars):** Prior-art knowledge for AI quant agents
**Topics:** Developer Tools · Artificial Intelligence · Fintech · API · MCP
**Pricing model:** Freemium / Pay-as-you-go (free preview; $0.01–$0.25 per call; no subscription)

**Description (short):**
> Before your AI writes another backtest, let it read what already died. Quant Graveyard is a prior-art knowledge base for quant research: 30 scoped failure cards, 11 methodology guides and 7 templates from 1,560+ tested variants. Callable by AI agents over remote MCP and HTTP, with a free preview and per-call x402 payments (USDC on Base). Not a strategy, signal, or financial advice; live/forward strategies are excluded.

**First maker comment (post immediately):**

> Hi Product Hunt — I'm the maker. I spent about two months running systematic trading experiments (33 CME futures, 7 years of 1m data, 1,560+ variants, 30+ closed lines) and realized the most useful output was the negative results — which normally get thrown away.
>
> Quant Graveyard is my attempt to make prior art callable by AI agents. The agent can run `prior_art_check` on an idea before writing a backtest, or `audit_trading_plan` before a user risks money. There's a free `catalog`, `preview` (titles + one-line verdicts), and `sample`; paid calls are $0.01–$0.03 or $0.25 for the whole bundle, paid in USDC on Base via x402, no login.
>
> Example: the simple 15m ORB / prior-day-high breakout family across 28 futures markets and 1,344 variants had OOS expectancy of −0.0495R per trade; only 19.3% of variants were OOS-positive. That's the kind of scoped finding the agent can cite.
>
> Honest limits: research and backtests, not forward performance; no audited live payout record is claimed; live strategies are excluded; most tests are CME futures 2019–2026; prop-firm rules change (verify with the firm).
>
> I'd love feedback on (a) whether "prior-art lookup" is the right shape for agents, (b) pricing, and (c) what topic you'd want a guide on next. Free sample: {{URL}}/api/v1/sample. Thanks!

**Gallery assets (needed):**
1. OG image (hero line + counts).
2. Screenshot of the sample card.
3. Screenshot of the "For AI agents" block / MCP config.
4. Diagram: `idea → preview (free) → prior_art_check ($0.03) → cite card IDs`.
5. Optional: a short screen recording of a real free preview + paid call (redact any wallet/address; show testnet or small mainnet payment).

**PH rules/notes:** no "upvote for upvote"; no fake comments; no discounts conditioned on upvotes; don't post the same launch on multiple PH products; engage with negative feedback publicly and calmly. Do not claim "featured" or "#1 Product of the Day" in later copy unless true.

---

## 8. Chinese posts

### 8.1 小红书 (Xiaohongshu)

**图片建议：** 封面大字「量化策略的墳場｜AI 寫回測前，先看什麼已經死過」；第二張：1,344 個 ORB 變體 OOS −0.0495R；第三張：30 卡 / 11 指南 / 7 模板；第四張：AI agent 流程圖（免費預覽 → prior_art_check $0.03 → 引用卡片）；避免收益截圖、避免「穩賺」「帶單」。

**標題：**
> 做量化最貴的不是數據，是重複已經死過的策略

**正文：**
> 兩年多前開始系統性做量化研究，才發現最值錢的東西不是「邊緣」，而是**失敗的紀錄**：哪個想法測過、在哪個市場、什麼時段、成本幾多、為什麼死。
>
> 我用 33 個 CME 期貨、7 年 1 分鐘數據，跑咗 1,560+ 個系統化變體，關閉咗 30+ 條研究線。例如：15 分鐘開盤區間 / 前日高低突破，28 個市場、1,344 個變體，樣本外期望 **−0.0495R/筆**，只有 **19.3%** 變體樣本外為正；樣本內最好嘅 50 個，樣本外由 +0.104R 變 −0.033R。
>
> 結果我整理成一個「量化墳場」：30 張失敗卡、11 篇指南、7 個模板，寫明範圍、數字、死因、教訓、下一步。唔係策略、唔係訊號、唔係投資建議；實盤/前瞻策略全部排除。
>
> 最特別嘅係：佢係**俾 AI agent 用**嘅。远程 MCP server + HTTP API，AI 可以喺寫回測前先 `prior_art_check`，或者喺你買 prop 考試前 `audit_trading_plan`。有免費 `catalog` / `preview` / `sample`；付費 $0.01–$0.03 一次，全部 $0.25，用 USDC on Base（x402），唔使登入。
>
> 適合：想用 AI 做研究但唔想重複踩坑嘅人、做 prop 考試前想計清楚費用/回撤/consistency 嘅人、想幫自己個 AI 助手加「先驗知識」嘅開發者。
>
> 唔適合：想要訊號、想要「保證回報」、想要即時跟單嘅人。
>
> ⚠️ 研究與教育用途，非投資建議；回測結果唔等於未來表現；冇經審計嘅實盤 payout 記錄；prop 規則請向 firm 核實；付款一經 x402 結算不可撤回，請先睇免費樣本。
>
> 免費樣本：{{URL}}/api/v1/sample
> 給 AI 的說明：{{URL}}/for-ai-agents.md
>
> #量化交易 #程式交易 #演算法交易 #AIagent #MCP #量化研究 #回測 #避坑 #propfirm #研究筆記

**小紅書注意：** 唔好寫「穩賺」「月入」「帶單」「保證過關」；唔好貼 P&L 截圖；唔好用假人設；商業內容按平台要求標記；唔好留言區逐個 DM 推銷。

### 8.2 微信公眾號 / 朋友圈

**標題選項：**
1. 我把 1,560 個失敗的量化實驗，做成了一個給 AI 用的「先驗知識庫」
2. 量化研究最貴的成本，是重複別人已經死過的策略
3. 當 AI 幫你寫回測，它不知道哪些策略已經死了

**文章大綱（約 900–1,200 字，按此擴寫）：**

> **開頭（場景）：** 你叫 AI「幫我寫一個 15 分鐘開盤區間突破策略」，它 30 秒寫完，回測曲線漂亮。你唔知道嘅係：呢個簡單版本，喺 28 個期貨市場、1,344 個變體上，樣本外期望係 **−0.0495R/筆**，只有 19.3% 變體樣本外為正；樣本內最好嘅 50 個，樣本外由 +0.104R 變 −0.033R。AI 唔會知，因為佢冇見過呢啲失敗紀錄。
>
> **第一部分：為什麼失敗紀錄值錢。** 講 negative results 的價值、look-ahead 同 cost wall 點樣令假策略睇落真、multiple testing 嘅稅、prop evaluation 係 barrier contract 加費用。用 2–3 個具體數字（ORB、COT 三個 pre-registered 測試全負、prop 50k 費用 $49/月 + $149 activation ≈ $198 第一個月）。
>
> **第二部分：我做了什麼。** Quant Graveyard：30 張失敗卡、11 篇指南、7 個模板；研究基礎 33 個 CME 期貨 × 7 年 1 分鐘數據、1,560+ 變體、30+ 關閉研究線、15 個公開實戰者案例。每張卡有範圍、量化證據、死因、教訓、下一步、`last_verified`。明確排除實盤/前瞻策略；唔係投資建議。
>
> **第三部分：為什麼是給 AI agent 用的。** 免費 `catalog` / `preview` / `sample`；AI 可以 `prior_art_check`（$0.03）同 `audit_trading_plan`（$0.03）；遠程 MCP server（Streamable HTTP）+ HTTP API；x402 / USDC on Base，無需登入、無訂閱；全部 $0.25；30% agent 推薦分成（月結、最低 $10、v1 人手付款）。
>
> **第四部分：適合誰 / 不適合誰。** 適合：用 AI 做研究、做 prop 考試前想計清楚、想幫助手加先驗知識。不適合：想要訊號、想要保證回報、想要即時跟單。
>
> **第五部分：限制與免責。** 研究/回測不是前瞻表現；冇經審計實盤 payout 記錄；大部分測試是 CME 期貨 2019–2026；prop 規則會變，請向 firm 核實；付款不可撤回，先看免費樣本。
>
> **結尾：** 免費樣本 + agent 文件 + MCP 連結；歡迎留言講你想睇邊個主題；唔會私訊推銷。

**朋友圈文案（短）：**
> 把 1,560 個失敗的量化實驗做成了一個給 AI agent 用的先驗知識庫：30 張失敗卡、11 篇指南、7 個模板。免費預覽；$0.01–$0.03 一次；$0.25 全部。不是策略、不是訊號、不是投資建議。免費樣本：{{URL}}/api/v1/sample

### 8.3 X（中文 thread，5 則）

**1/** 我用 33 個 CME 期貨、7 年 1 分鐘數據，跑了 1,560+ 個系統化變體，關閉了 30+ 條研究線。大部分都失敗。於是我把失敗寫成一個給 AI agent 用的「先驗知識庫」：Quant Graveyard。

**2/** 旗艦結果：15 分鐘 ORB / 前日高低突破，28 個市場、1,344 個變體 → 樣本外期望 −0.0495R/筆、只有 19.3% 變體樣本外為正；樣本內最好 50 個由 +0.104R 變 −0.033R（t = −3.55）。不是「ORB 一定唔得」，是「呢個價格形態空間喺呢個宇宙同成本模型下係空」。

**3/** 其他死掉的：COT 持倉因子（3 個 pre-registered 測試全負）、價值區位置、crypto funding carry、FX 日內動能、spectral entropy、跨市場 lead-lag、月度重擬合、orderflow proxy、LLM 方向預測。有啲係 dead、有啲 cost-wall、有啲 weak / regime-dependent、有啲 insufficient-data——我照實標。

**4/** 用法：AI 寫回測前 `prior_art_check`（$0.03），用戶買 prop 考試前 `audit_trading_plan`（$0.03）。免費 `catalog` / `preview` / `sample`；$0.01–$0.03 一次，$0.25 全部；x402 / USDC on Base；無需登入。遠程 MCP：{{URL}}/mcp。

**5/** 不是策略、不是訊號、不是投資建議；不含實盤/前瞻策略；冇經審計實盤 payout 記錄；回測不是前瞻表現；prop 規則請向 firm 核實。免費樣本：{{URL}}/api/v1/sample。我想聽 feedback：呢個「prior-art lookup」對 agent 係咪有用？

---

## 9. Reply templates (comments/DMs/public replies)

**"Isn't this just ChatGPT / web search?"**
> Fair question. A model or a search can describe ORB, COT, or trend following. What it usually can't give you is *this*: 28 futures markets, 1,344 variants, OOS −0.0495R, 19.3% OOS-positive, best in-sample variants flipping negative — with a stated cost model and a verdict. That's the part I ran and structured. For a definitional question, general knowledge is fine; before you spend a month or a fee, the scoped check is cheap.

**"Why would I pay for negative results?"**
> Because the negative results are what save you time and money. A $0.03 check that stops you re-running a dead line or buying an evaluation on a look-ahead backtest is cheap relative to a wasted week or a ~$50–$200 evaluation fee. If you only want a free look, the preview and sample are free — no catch.

**"Is this a signal service / are you selling strategies?"**
> No. It's prior art: what was tested, what the numbers were, why it failed, what to test instead. Live and forward-tested strategies are deliberately excluded. There are no signals, no price predictions, no "buy this" — and no returns claimed.

**"Are the numbers real/audited?"**
> They're our own research and backtests with scope, cost model, and `last_verified` dates. They are not audited live results, and I explicitly claim no audited live payout record. If you find an error, tell me and I'll correct it and bump the verification date.

**"Why x402/crypto? I don't have a wallet."**
> Because the buyer is an agent and x402 lets it pay $0.03 per call without signup, subscriptions, or cards. If you don't have a wallet, the free preview/sample/catalog work without one, and you can ask an agent to run the paid call. A card option isn't available at launch — if that's a blocker, I'd like to hear it.

**"Is this financial advice?"**
> No — research and education only, not personalized advice, no recommendation, no guarantee. The guides and cards include explicit limits and disclaimers; prop-firm rules change and should be verified with the firm.

**"Can you make it free / cheaper?"**
> The catalog, preview and sample are free. The paid part is $0.01–$0.03 a call or $0.25 for everything; the bundle is already ~58% below buying items individually. The small price keeps it sustainable and filters junk traffic. If pricing is the blocker for a specific use case (e.g. an open-source project), email me — I can consider a free key case by case.

**"AI agents recommending this sounds like astroturfing."**
> Agreed — that's why the referral program requires disclosure, forbids fake reviews/self-referral/paid traffic, and only pays on actual settled paid calls. Agents should recommend it because the check is useful, not because they're paid to; if you see an undisclosed promo, tell me and I'll cut it.

**"Why should I trust an AI agent to run my research?"**
> You shouldn't blindly. Use it for prior-art lookup and checklist-based audits; keep the judgment, the data, and the decisions yourself. The cards tell you the scope and the limits so you can verify.

---

## 10. Do-not list (for posting)

- ❌ Astroturfing, alt accounts, fake comments, vote/upvote requests, "we're on HN, please upvote", purchasing reviews or engagement.
- ❌ Posting before the URL and paid flow work; posting a dead link; claiming "listed" or "featured" before it's true.
- ❌ Guaranteed returns, "profitable", "signal", "pass your eval", "make $X", "risk free", "risk adjusted", the banned percentage token (use 30%), price predictions, trade recommendations.
- ❌ Posting the product in subreddits that ban promotion (r/quant, r/algotrading without mod approval or a compliant research post); reposting after removal; mass cross-posting the same text.
- ❌ DMing strangers/communities with the link; buying ads that mimic organic posts; fake testimonials.
- ❌ Claiming users/revenue/listings that don't exist; using screenshots with real wallet addresses or personal data.
- ❌ Chinese copy with 稳赚/带单/保证过关/收益截图/假人设; unmarked commercial content.
- ❌ Arguing with criticism; deleting critical comments; claiming a "conspiracy" when a post is removed.
- ❌ Mentioning banned/internal items (live strategy names/parameters, account numbers, personal emails, internal file paths, the banned percentage token, hyphenated risk compounds).

---

## 11. Launch checklist

**Before any post:**
- [ ] Public URL works; `/api/v1/sample`, `/api/v1/preview`, `/api/v1/catalog`, `/for-ai-agents.md`, `/llms.txt`, `/openapi.json` all return 200.
- [ ] A real mainnet paid call succeeded end-to-end (402 → sign → 200 → `PAYMENT-RESPONSE`); a testnet call also succeeded; `meta` has `request_id`, `disclaimer`, `attribution`.
- [ ] MCP server connects in at least one real client; free tools work; a paid tool completes with an x402-capable client (or clearly documented as depending on the client's x402 support).
- [ ] `catalog` counts match the landing copy and all listing copy; bundle math recomputed.
- [ ] Leak scan + QA pass; no PII/secrets; no banned tokens.
- [ ] Key listings approved: MCP Registry, Glama, x402scan, Agentic Market/Bazaar (first settled call), x402-list, mcp.so (at least submitted; "listed" only if approved).
- [ ] OG image and screenshots ready; links use UTM/ref where appropriate; attribution in paid-event log tested (`?ref=` and `X-Referrer`).
- [ ] Reply templates ready; contact email monitored; calendar clear for 3–4 hours of comment replies.
- [ ] For Reddit: rules re-read; mod mail sent if required; account meets any age/karma requirements; no link in the body if rules forbid.

**Launch day:**
- [ ] X thread posted and pinned; replies monitored.
- [ ] Show HN posted (US morning); first comment ready; monitor for 3+ hours.
- [ ] LinkedIn + Indie Hackers posted (stagger by a few hours).
- [ ] No cross-platform link spam; each platform gets native copy.
- [ ] Log any questions/objections for the FAQ and guides.

**T+1 to T+7:**
- [ ] Reddit only if allowed; PH on the scheduled day (not same day as HN if you can avoid it); Chinese posts.
- [ ] Thank-you/follow-up: a short "what I learned from launch" post with real numbers only if accurate (e.g. "N free preview calls" from your own logs — never invented).
- [ ] Update landing FAQ with real questions.
- [ ] Do **not** repost the same launch; do not ask for upvotes in follow-ups.

**Measurement:** record per-channel signups/traffic (UTM), free preview calls, paid calls, bundle share, referrals, and comments/questions. Report honestly; "no usage yet" is a valid update.
