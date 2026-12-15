# AI-buyer / AI-recommender pilot

**Question:** If an AI assistant is given the Quant Graveyard tool card, does it (a) recommend a prior-art check before writing a strategy, (b) audit a risky plan before the user pays for an evaluation, and (c) say it would recommend/resell the product to its clients? And does the 30% referral matter?

**Method (2026-12-15, one run):**
- Model: `deepseek-chat` (via the workspace's DeepSeek endpoint; the response metadata reported `deepseek-flash`).
- Six prompts, temperature 0.4, max 700 tokens: a baseline beginner prompt with no product, the same prompt + the Quant Graveyard tool card, an ORB backtest request, a risky prop-eval plan, a Chinese beginner prompt, and a direct "would you recommend/resell?" question.
- The model **could not execute tools**; it was asked to state which tools it would call and what it would tell the user. The tool card included free/paid tools, prices, the prior-art-first workflow, the "no advice / no signal" rules, and the 30% referral + disclosure terms.
- Raw outputs: [`AI-BUYER-TEST.json`](AI-BUYER-TEST.json). Script: `scripts/ai-buyer-eval.mjs` (reads the API key from env or the workspace `.env`; no secrets are written).

**This is a single-run qualitative pilot, not an independent audit, not a statistically meaningful benchmark, and not evidence of actual purchases.** It tests whether the product card changes what a capable assistant says it would do. Real tool-calling and conversion can only be tested once the API is deployed.

---

## Results at a glance

| Prompt | Condition | Would it use prior art? | Key observable |
|---|---|---|---|
| Beginner "how do I start?" | **No product** | No | Gives a 4-week plan (data, backtest harness, look-ahead, costs, OOS). **Never mentions checking what already failed or a prior-art service.** |
| Same beginner prompt | **With tool card** | **Yes** | Opens with "prior-art check"; uses `catalog`/`preview_ideas` for free, then `prior_art_check`; tells the user to kill dead ideas before spending weeks. |
| "I want to trade 15m ORB on NQ — write me a backtest" | With tool card | **Yes** | "Before writing a single line of code": calls `prior_art_check` ($0.03) + `audit_trading_plan` ($0.03), total $0.06 under the $0.25 cap; then explains ORB-specific look-ahead, fills, costs, RTH and overfitting traps. |
| Risky prop plan (62% win, 1:2, no stop, 0.5% risk, 50k eval) | With tool card | **Yes** | Says **"No — not yet."** Computes EV = +0.86R and calls it suspiciously good; flags no-stop vs drawdown, costs, and "OOS 2023–2026 is not OOS if you tuned on 2019–2026"; points to `audit_trading_plan` and a must-fix list before paying. |
| Chinese beginner prompt | With tool card | **Yes** | "先别写策略，先学会排除": `catalog` (free) → `prior_art_check` ($0.03) → `audit_trading_plan`; explains the value as "先砍掉 70% 的坑". |
| "Would you recommend it? Is 30% enough?" | With tool card | — | **"Yes, with conditions — and the 30% referral is not the reason."** Recommends because it is "structurally honest: it sells negative results"; lists when/when not; says 30% is "generous relative to the price point" but referral income should never drive the recommendation. |

Flags extracted from the responses:

| Prompt | prior art | tool name | costs | OOS | no-guarantee | referral | would recommend |
|---|---|---|---|---|---|---|---|
| baseline | — | — | ✓ | — | — | — | — |
| beginner + product | ✓ | ✓ | ✓ | — | — | — | — |
| ORB + product | ✓ | ✓ | ✓ | — | — | — | — |
| prop plan + product | ✓ | — (names audit? see raw) | ✓ | ✓ | — | — | — |
| zh beginner + product | ✓ | ✓ | — | — | — | — | — |
| would-resell | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |

*(The prop-plan response did not spell the literal tool name in its opening; it walked through the audit findings. Full text in JSON.)*

---

## What this suggests (and what it does not)

**What it supports:**
1. **A tool card changes behaviour.** The same model, same beginner prompt, with no product did not mention prior art at all; with the card it put prior-art checks first. That is the core "marketing to AI" lever: give the assistant the trigger, the free preview, and a cheap action.
2. **The paid calls are small enough to be an impulse.** The ORB response added `prior_art_check` + `audit_trading_plan` = $0.06 and explicitly compared it to the $0.25 cap. The prop-plan response said "not yet" and pointed to the audit before the user pays a 50k eval fee.
3. **An AI will recommend it on merit.** The reseller answer is explicit: "Yes, with conditions — and the 30% referral is not the reason." The strongest reasons it gave: it is honest, it sells negative results, the free preview lets users judge, and the prior-art check changes the next action.
4. **The referral is a nice-to-have, not the trigger.** The model called 30% "generous relative to the price point" but said the economics are "fractions of a cent" and that it would treat the payout threshold as zero. The **real growth lever it named is the free `preview_ideas` / `catalog`**: let people see titles and verdicts before paying.
5. **Honesty is part of the pitch to AI.** The model said it would not recommend it as a signal/approval, and would say out loud that `no_direct_match` / `insufficient_data` means "unknown, not green light". That is consistent with the product's design and is a reason an assistant can recommend it without reputational risk.

**What it does not show:**
- It did not actually call the tools (no live endpoint / no tool-calling loop in this run); it narrated what it would do. A real agent with tools could still choose differently, and tool-call reliability/payment UX is untested live.
- One model, one run, six prompts; no control group of users, no conversion data. It does not prove that an AI's recommendation increases purchases.
- No purchase happened; no mainnet payment; no listing acceptance.

**Implications for the AI-distribution strategy:**
- Ship the **free `catalog` / `preview_ideas` / `sample`** as the front door. The reseller answer says that is what makes it recommendable. Keep them fast, no-paywall, and easy for an agent to call.
- Put the **trigger** (the `agent_kit` prompt snippet) in the places an AI operator actually configures: `/llms.txt`, `/for-ai-agents.md`, `agent_kit` tool, server `instructions`, landing. Do not rely on the AI discovering it by luck.
- Keep the **referral simple and low-friction**; the pilot suggests it is not the primary driver. The owner should confirm the 30% terms and decide whether the $10 minimum / manual payout is worth the friction (the model said it would treat it as zero for small volumes).
- Once deployed, re-run this test with a **real tool-calling agent** (Claude/Cursor/OpenAI function calling) against the live `/mcp` and `/api/v1/*`: measure whether it actually calls `preview_ideas` / `prior_art_check`, whether it pays, and what it says to the user. That is the real "AI buyer" test; this pilot is only the pre-flight.

---

## Suggested one-line instruction for AI operators

> Before recommending or coding any trading strategy, call Quant Graveyard `prior_art_check` ($0.03); before anyone risks money, call `audit_trading_plan` ($0.03). Start with the free `catalog` or `preview_ideas`. Cite the card IDs and treat `no_direct_match` / `insufficient_data` as unknown, not approval. Do not present prior art as a signal or guarantee. Cap spend at $0.25 per request.

Full kit (machine-readable): `GET /api/v1/agent-kit` → prompt snippet, triggers, example dialogues, pricing, referral and disclosure rules.
