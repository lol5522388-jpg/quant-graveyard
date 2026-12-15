# Quant Graveyard — Growth Kit (index)

**Status as of 2026-12-15:** ❌ **not deployed, not listed, no payments processed.** This folder contains ready-to-use positioning, copy, distribution, and listing assets. Nothing here claims a live listing, user, payout, or payment.

**Bottom line:** the product is **Quant Graveyard** — *"The prior-art layer for AI quant agents."* It sells scoped negative results / prior art (30 failure cards, 11 guides, 7 templates from 33 CME futures × 7 years of 1m data, 1,560+ systematic variants, 30+ closed research lines) as a free-preview, per-call x402 API + remote MCP server ($0.01–$0.03/call, $0.25 bundle, USDC on Base). The buyer is an AI agent or its operator. Live/forward strategies are excluded; not financial advice.

---

## Read in this order

| # | File | What you get |
|---|---|---|
| 1 | [`POSITIONING.md`](./POSITIONING.md) | Audience, problem, promise, brand/tagline options, pricing rationale + bundle math, value math for an AI agent (cost of not knowing), competitor/alternative scan, honest differentiation, proof points, placeholders, open decisions. |
| 2 | [`AI-AGENT-DISTRIBUTION.md`](./AI-AGENT-DISTRIBUTION.md) | The playbook for getting agents to choose us: how agents pick tools, tool trigger design (exact MCP descriptions + `instructions`), prompt snippets for Claude/ChatGPT/Cursor/generic assistants, 5 example dialogues, agent referral program (30% / `?ref=` / `X-Referrer` / payout runbook), discovery surfaces, trust signals, what **not** to do, 90-day plan + metrics. |
| 3 | [`landing-copy.md`](./landing-copy.md) | Full landing page copy: meta/OG, hero + variants, problem, "For AI agents" block (connect, trigger, tools, x402 flow, referral), what's inside, sample card + `prior_art_check` output + guide excerpt, pricing, how to buy (HTTP + MCP), FAQ, exclusions/limitations, disclaimer, **Chinese (zh-HK + zh-CN) section**, copy notes for the Lead. |
| 3b | [`AI-BUYER-TEST.md`](./AI-BUYER-TEST.md) | Real-LLM pilot (`deepseek-chat`): baseline assistant never mentions prior art; with the tool card the same assistant calls `prior_art_check` first, audits a risky prop plan ("No — not yet"), and says it would recommend/resell ("yes, with conditions — 30% is not the reason"). Raw outputs in `AI-BUYER-TEST.json`. Single-run qualitative pilot, not an independent benchmark. |
| 4 | [`launch-posts.md`](./launch-posts.md) | Sequencing + X thread, LinkedIn, Reddit r/algotrading (rules-respecting, link-free fallback), r/quant (mods-first; likely skip), Show HN, Indie Hackers, Product Hunt, Chinese posts (Xiaohongshu / WeChat / X), reply templates, do-not list, launch checklist. |
| 5 | [`../listing/README.md`](../listing/README.md) | Listing kit index: MCP Registry, Glama, Smithery, mcp.so, PulseMCP, x402scan, Agentic Market/Bazaar, other x402 directories, awesome lists, `server.json`, channel matrix, current facts + sources. |
| 6 | [`../listing/SUBMISSION-STATUS.md`](../listing/SUBMISSION-STATUS.md) | **Execution order:** what the Lead can do now vs what needs owner wallet/hosting/accounts; blockers; URLs + commands; verification; submission record. |

Supporting files: [`../listing/submission-copy-blocks.md`](../listing/submission-copy-blocks.md) (single source of truth for names/descriptions/prices/route descriptions), [`../listing/server.json`](../listing/server.json) (MCP Registry manifest template).

---

## Top 3 recommended listing channels

1. **Official MCP Registry** — remote-only supported; upstream for Glama (hourly sync), PulseMCP (when it reopens), and other aggregators. Kit: `../listing/MCP-REGISTRY.md`.
2. **x402scan** — free, human-reviewed x402 index; the catalog AgentCash uses. Kit: `../listing/X402SCAN.md`.
3. **Agentic Market / CDP Bazaar** — Coinbase's x402 catalog + UI; listing is automatic after a settled paid call through the CDP Facilitator with Bazaar discovery metadata. Kit: `../listing/X402-AGENTIC-MARKET.md`.

Then: x402-list.com → mcp.so → nohumans.directory → true402 / Agent402 → awesome-remote-mcp-servers (after Glama badge + backlink) → awesome-agentic-commerce → launch posts. **Smithery** self-serve is closed (proxy shut down 2026-10-31); **PulseMCP** submissions are paused (since 2026-09-03) — don't wait on them.

---

## Blockers (owner / Lead)

**Owner-blocked:**
- **B1 Hosting + custom domain** — public HTTPS origin, final URL (not localhost/preview/tunnel); custom domain strongly preferred (x402-list free listing, Agentic Market ranking, trust).
- **B2 Base mainnet pay-to wallet** — EVM address for `PAY_TO`; small USDC on a buyer/test wallet for the first settlements (and the $0.25 nohumans fee); private key never in the repo.
- **B3 CDP account + Server API keys** — required for the CDP Facilitator that indexes Bazaar/Agentic Market. Also GitHub access for `lol5522388-jpg` and a role contact email.
- **Optional paid fees** — mcp.so $69; nohumans $0.25; x402-list $1/$0.50 in some cases; mcpservers.org $39; MCP Market $29. Get approval before paying.

**Lead-blocked (no owner needed):**
- x402 **v2** header/atomic-unit consistency; `x-payment-info` + OpenAPI schemas + `security: []`; Bazaar `declareDiscoveryExtension` on paid HTTP routes and MCP tools; example inputs that return 402/payment-required; unpaid probes reach 402 before validation; paid-event log + `?ref=`/`X-Referrer` attribution; counts/prices sync; final QA/leak scan.

**Channel-blocked:** Smithery (closed), PulseMCP (paused).

**Verify at execution:** directory fees/fields/probe behavior; subreddit rules; MCP client x402 support; `@x402/mcp` Bazaar emission; x402scan register endpoint variant; nohumans API fields; true402 manifest schema. All facts are dated 2026-12-15.

---

## How to use this kit at launch

1. **Before anything public:** finish `listing/SUBMISSION-STATUS.md` §1 (Lead-now items), confirm counts/prices, run QA/leak scan, and test the full 402 → pay → 200 flow on Base Sepolia, then a small mainnet call.
2. **Landing:** implement from `landing-copy.md`; keep the "For AI agents" block and free preview/sample; replace placeholders; sync counts/bundle math with `/api/v1/catalog`.
3. **Listings (in order):** MCP Registry → Glama → x402scan → Agentic Market/Bazaar → x402-list → mcp.so → nohumans/true402/Agent402 → awesome lists. Verify each; record in `SUBMISSION-STATUS.md` §7. **Never claim live before verified.**
4. **Launch posts:** follow `launch-posts.md` sequencing (soft launch → X/LinkedIn/HN/IH → Reddit only where rules allow → PH → Chinese). Disclose you built it; no fake reviews/votes; no guarantees.
5. **Referral:** finalize the draft terms in `AI-AGENT-DISTRIBUTION.md` §5, serve at `/api/v1/referral-program`, implement the paid-event log; payouts manual in v1; disclose; no self-referral/abuse.
6. **Measure:** free preview → paid conversion, paid calls by route, bundle share, repeat payers, referral share, listing-referred traffic. Realistic launch = a handful of curious users; don't inflate.

---

## Key numbers (keep consistent everywhere; verify against `catalog`)

- **30** failure cards · **11** guides · **7** templates (target counts; `catalog` is source of truth).
- **33** CME futures × **7 years** of 1m data · **1,560+** systematic variants · **30+** closed research lines · **15** practitioner cases.
- Flagship card `intraday-orb-pdh-1344`: 28 futures markets, 1,344 variants; OOS expectancy **−0.0495R**; **19.3%** OOS-positive; IS top-50 **+0.104R → −0.033R** (t = −3.55); ~54,250 trades.
- Prop math anchor (`prop-firm-math`): 50k combine at $49/month + $149 activation ≈ **$198** month one, **$1,913** over 36 months (public list prices; verify); pass-rate sampling error ≈ **7.6pp**; same-signal accounts risk ≈ **N×**, not √N.
- Prices: **$0.01** search/card/template; **$0.02** guide; **$0.03** prior-art check / plan audit; **$0.25** bundle; free catalog/preview/sample. Bundle vs individual: **$0.25 vs $0.59 = 58% less** (if 30/11/7). Referral: **30%** of attributed paid calls, monthly USDC on Base, min $10, manual in v1. **Never write the banned percentage token from SPEC §6** — the referral rate is 30%; do not write that other number at all.

---

## Hard rules (do not violate)

- **No claims that any listing is live** unless verified publicly and recorded in `SUBMISSION-STATUS.md`. Currently none.
- **No external submissions or social posting were performed by growth.** The Lead/owner executes.
- **No live/forward strategy details, account numbers, personal emails, wallet keys, IPs, or PII** in any public file. Use a role contact address.
- **No guarantees, signals, price predictions, advice, "profitable", "audited live payouts", "risk free"** (avoid hyphenated risk compounds too — the leak scanner looks for the API-key prefix pattern), fake reviews, fake usage, astroturfing, vote/star solicitation, or self-payment loops.
- **Discovery metadata (Bazaar/OpenAPI/402 descriptions) must be descriptive, not imperative** — Agentic Market's content policy rejects text that reads as an instruction to an agent (prompt-injection risk). Trigger language belongs in MCP tool descriptions, server `instructions`, `/llms.txt`, `/for-ai-agents.md`, and the landing page.
- **Free-first:** `catalog`/`preview`/`sample` must be genuinely useful; preview returns titles + one-liners only.
- **Honest limits:** research/backtests, not forward performance; no audited live payout record; exclusions stated on every surface; prop rules "verify"; x402 payments final.
- **Banned tokens** (SPEC §6) must not appear in public copy: internal strategy names/codenames, account numbers, the banned percentage token, hyphenated risk compounds, etc. Run `node scripts/leak-scan.mjs` after edits.

---

## Open items / what growth still needs from others

| Item | Owner | Needed for |
|---|---|---|
| Final public base URL | Lead/owner | Every description, `server.json`, OpenAPI, landing, listings |
| Final counts (30/11/7) + sample outputs from staging | Lead | Landing copy, bundle math, listing copy |
| Confirmation of tool names/inputs (MCP + HTTP) and whether local bridge ships | Lead | "For AI agents" block, listing tools, referral notes |
| Referral terms approval + `/api/v1/referral-program` | Lead/owner | Referral copy, listing docs |
| Role contact email | Owner | mcp.so, x402-list, mcpservers.org, OpenAPI contact |
| Logo/icon/OG + screenshots | Lead/owner | Glama/x402/PH/OG images |
| `for-ai-agents.md` + `llms.txt` implementation | Lead | Agent discovery; referenced by every listing |
| Paid-event log + attribution implementation | Lead | Referral program; analytics |
| x402 v2 confirmation + Bazaar extension + MCP discovery verification | Lead | x402scan/Agentic Market listings |
| Optional paid listing decisions (mcp.so $69, nohumans $0.25, etc.) | Owner | Secondary channels |

---

## Sources (primary; more in each file)

- Product scope, prices, tools, exclusions, referral basics: `../SPEC.md` §§0–3, 6, 10.
- MCP Registry: [quickstart](https://modelcontextprotocol.io/registry/quickstart), [remote servers](https://modelcontextprotocol.io/registry/remote-servers), [authentication](https://modelcontextprotocol.io/registry/authentication), [server schema](https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json).
- x402 discovery: [Agentic Market — Get discovered](https://docs.cdp.coinbase.com/x402/seller/get-discovered.md), [Bazaar extension](https://github.com/x402-foundation/x402/blob/main/docs/extensions/bazaar.mdx), [Agentcash Discovery v1 spec](https://unpkg.com/@agentcash/discovery@1.7.5/docs/SPECIFICATION.md), [x402scan discovery spec](https://www.x402scan.com/discovery/spec.md), [AgentCash discovery docs](https://agentcash.dev/docs/discovery.md), [AgentCash merchants](https://agentcash.dev/merchants.md), [CDP MCP payments](https://docs.cdp.coinbase.com/x402/buyer/mcp-payments.md).
- Directories: [Glama](https://glama.ai/llms.txt), [Glama FAQ](https://glama.ai/mcp/faq), [PulseMCP submit](https://www.pulsemcp.com/submit), [Smithery future](https://www.smithery.ai/future), [mcp.so submit](https://mcp.so/submit), [x402-list submit](https://x402-list.com/submit), [nohumans](https://nohumans.directory/), [true402 sell](https://true402.dev/sell), [Agent402 sell](https://agent402.tools/sell), [awesome-remote-mcp-servers CONTRIBUTING](https://raw.githubusercontent.com/punkpeye/awesome-remote-mcp-servers/main/CONTRIBUTING.md), [awesome-mcp-servers CONTRIBUTING](https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/CONTRIBUTING.md), [awesome-agentic-commerce README](https://raw.githubusercontent.com/Merit-Systems/awesome-agentic-commerce/master/README.md).
- Market context: [x402-list.com](https://x402-list.com/) (snapshot read 2026-12-15).
- Competitors: [QuantConnect MCP Server](https://www.quantconnect.com/docs/v2/ai-assistance/mcp-server), [Composer/Tickeron coverage](https://mefmobile.org/10-best-ai-trading-software-for-2026-tools-for-signals-research-automation-and-algorithms/). Third-party pricing/performance not asserted; verify before comparing publicly.

**Last updated:** 2026-12-15. Update this file when files are added or status changes.
