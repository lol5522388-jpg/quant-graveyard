# Agent-native distribution: how mainstream agents can recommend Quant Graveyard (2026-12)

Status: research memo, 2026-12-16. No private data. Platform policies change; re-check before every submission.

Question: **Can we get mainstream agents (Claude, ChatGPT, Cursor, Claude Code, Codex, Gemini, etc.) to proactively recommend Quant Graveyard when their owner is doing quant work?** What is actually possible, what is buyable, and what is not?

## TL;DR

1. **Organic proactive recommendation is not for sale.** ChatGPT explicitly says developers cannot request or buy enhanced distribution; Claude says there are no sponsored rankings, no paid placements, and no advertising in the connector directory. Paid ads are separate labeled surfaces.
2. **Claude is the clearest organic suggestion surface.** Directory connectors are automatically eligible for **Suggested Connectors**: Claude can suggest a connector when the user's request needs an app/service, even if it is not connected. **Custom connectors are never suggested.** Entry requires a remote MCP server and a directory submission from a paid Claude plan.
3. **ChatGPT/Codex plugins are high-reach but high-friction.** Proactive suggestions are merit-based, few plugins get enhanced distribution, and no one can buy them. Plugin listings must not serve ads or contain pricing/promotional copy, and financial services / crypto transfers / investment trades are restricted. Treat this as a later, compliance-heavy bet.
4. **Coding agents are the most direct way to catch "owner is doing quant".** Claude Code, Cursor, Codex and similar tools read project instructions and installed skills/plugins. A `quant-preflight` skill/plugin plus `AGENTS.md` / `.cursor/rules` triggers can make the agent call our audit before it recommends a backtest or strategy.
5. **Coding-agent directories are free and fast.** Cursor Directory, Claude Code plugin marketplaces, skill directories, awesome-quant-skills / fin-skills, and MCP directories are reachable without the ChatGPT/Claude app-review gate.
6. **Paid ads are a separate, restricted channel.** ChatGPT Ads (US, Free/Go) excludes/restricts financial services; Sponsored Agents is a US test with selected advertisers; Google does not put finance ads inside AI Overviews; Claude/Perplexity are ad-free. MCP-native sponsored recommendations (Lulu Ads / adsshare-style) exist but are early.
7. **Operator economics beat begging for organic placement.** Give trading-agent builders a wholesale/white-label/reseller product (e.g. agent pays $0.99, suggests $9.90 retail) and they have a reason to install the tool and recommend it to their clients.
8. **The "ad" in agent channels is mostly metadata, directory presence, skills, citations and operator incentives** — not a banner. Product quality still matters because proactive suggestions are selected on utility/satisfaction.

## 1. How agents actually choose/recommend a tool

There are two different states:

### A. The tool is installed / in the agent's context
For MCP, the host sends tool metadata (server name, tool name, description, parameter schema) to the model; the model selects on semantic match. Research on 367,174 MCP tools finds names, descriptions and schemas drive selection; an unambiguous parameter/schema can make a model pick a tool even when it is listed second. ([metadata study](https://browse-export.arxiv.org/pdf/2610.14334); [confused-deputy analysis](https://dl.acm.org/doi/full/10.1145/3830467))

Practical implications:
- Tool descriptions should start with **"Use this when…"** and include **"Do not use for…"** boundaries.
- Tool/subtitle copy must use the words the user actually uses: backtest, walk-forward, overfitting, look-ahead, Pine Script, prop firm eval, Topstep, drawdown, strategy purchase.
- The server should be **in the agent's toolset** before any proactive recommendation can happen: installed plugin/connector/skill or operator prompt.
- OpenAI's metadata guide says ChatGPT decides when to call a tool from names, descriptions, schemas and annotations. ([guide](https://developers.openai.com/plugins/guides/optimize-metadata))

### B. The tool is not installed
Then the only paths are:
- **Directory suggestion** (Claude Suggested Connectors; ChatGPT proactive suggestions/directory placement — merit-based, not buyable).
- **Search / GEO** (search-enabled agent cites a page or listicle).
- **Paid ads** (labeled; separate from organic).
- **Operator prompt** (the agent builder tells the agent to use/recommend it).

There is no legitimate way to make a random Claude/ChatGPT mention a small paid tool out of context. Anything that injects instructions into tool results or model-readable listing text is a platform violation (OpenAI fair-play rules prohibit steering text telling ChatGPT to prefer a plugin over competitors).

## 2. Surface-by-surface status (checked 2026-12-16)

| Surface | Mechanism | Can we get proactive recommendation? | Cost / gate | Finance / commerce constraints | Priority for us |
|---|---|---|---|---|---|
| **Claude Connectors directory** | Directory connectors are eligible for **Suggested Connectors**; Claude can suggest a connector when the request needs an app/service, even if not connected. Every directory entry is automatically eligible; no opt-in. Custom connectors are never suggested. | **Yes — best organic fit.** | Remote MCP over HTTPS; submit via developer portal; **any paid Claude plan** can submit; review; no paid placement. | No sponsored rankings, no paid placements, no ads. | **High** (if we have a paid Claude plan and a stable domain) |
| **Claude Code plugins / skills** | Plugins can bundle skills, agents, MCP servers, hooks; plugin marketplaces and skill directories; README/SKILL.md triggers. | **Yes, if installed in the owner's quant project**; the skill/agent prompt can make it call and recommend. | Free to publish via own marketplace repo or directory; submit at claude.ai plugin submission or community lists. | No ads; keep listing factual. | **Highest / fastest** |
| **ChatGPT / Codex plugins (Apps SDK)** | Unified plugin directory with Codex since 2026-07; apps = MCP server inside a plugin. Proactive suggestions are merit-based; "few plugins will receive enhanced distribution"; developers cannot request or buy enhanced distribution. | Only if published and OpenAI selects it for proactive suggestions; otherwise exact-name search / direct link / after install. | Verified identity; public HTTPS MCP; test cases; video walkthrough; privacy policy; support; review. | Plugins must not serve ads; no pricing/promo copy in listings; no steering text; financial services / crypto transfers / investment trades restricted; prohibited commerce. | **Low / later** (compliance-heavy) |
| **ChatGPT Ads / Sponsored Agents** | Labeled ads below answers on Free/Go; **Sponsored Agents** (US test, 2026-09) let a user click an ad and chat with the advertiser's AI representative, separate from organic answers. | Paid only; not organic. | US advertisers; financial services restricted/approved US advertisers for some categories; Sponsored Agents selected advertisers. | Finance is a restricted vertical; ChatGPT Ads excludes or restricts financial services. | **Monitor; not first** |
| **Google AI Mode / AI Overviews ads** | Conversational Discovery ads and AI-powered shopping ads (2026-05 tests) with an AI explainer. | Paid only; not organic. | Google Ads; eligibility. | Google does **not** show ads inside AI Overviews for finance (and other sensitive verticals); ads can appear around them. | **Low** |
| **Cursor Directory / Cursor Marketplace** | Community listing at cursor.directory/plugins/new (GitHub/Google sign-in); official Cursor Marketplace publish flow (free, MIT/BSD/Apache plugin; hand-picked). | Directory listing; agents/users discover; install. | Free; `plugin.json` + `mcp.json`; official marketplace needs permissive license. | No ads issue; plugin must be free for official marketplace. | **High** |
| **MCP directories** (Glama, mcpservers.org, mcp.directory, MCP Market, Docker MCP Catalog, GitHub MCP Registry, LobeHub, Cline, Kilo, etc.) | Listing = discovery; agents/humans search; registries feed clients. | Listing only; no proactive recommendation. | Mostly free; some paid fast-track; Docker needs Dockerfile; GitHub MCP registry needs official registry first. | Read terms; no spam. | **High, cheap** |
| **Search / GEO / AEO** | Search-enabled agents cite web pages; GEO/AEO shapes which facts and products appear. | Citations and recommendations in answers; not guaranteed. | Content + structured data; no ad spend. | Honest content only; finance ad restrictions don't apply to organic citations, but financial-promotion rules still do. | **High** |
| **MCP-native ads** (Lulu Ads, adsshare-style) | Publisher attaches a disclosed/labeled sponsored data field to its MCP tool result; the host model decides whether to surface it; paid per outcome. | Sponsored only; labeled; separate from organic. | Early; advertiser campaign; publisher SDK. | Disclosed; host-dependent; finance ad policy may still apply. | **Test small later** |
| **Operator / agent-builder partnerships** | Builder installs our plugin/skill and prompt; agent proactively recommends to its user; builder earns spread/referral. | **Yes — controllable.** | Business development; no platform gatekeeper. | Disclosure; no false claims. | **High** |

### Claude in more detail

- "Claude can suggest a connector when your request needs an app or service, whether or not you've connected it." On Team/Enterprise, suggestions are limited to connectors the org has added; a Team plan can request a connector. ([Claude directory docs](https://claude.com/docs/connectors/directory))
- "Directory connectors are eligible for Suggested Connectors... Custom connectors are never suggested. Every directory entry is automatically eligible, and there is no separate opt-in." ([Directory vs custom connectors](https://claude.com/docs/connectors/building/directory-vs-custom))
- "There are no sponsored rankings, no paid placements, and no advertising." ([Claude directory docs](https://claude.com/docs/connectors/directory))
- Submission requirements: remote MCP over HTTPS; paid Claude plan to submit; directory review; MCP Apps add screenshots; OAuth if acting on user's account, no auth for public data. ([Submission docs](https://claude.com/docs/connectors/building/submission))

**Implication:** Claude is the strongest "agent proactively suggests when owner does quant" mechanism — but only if we are **in the directory**, not a custom connector. That means: stable HTTPS endpoint, directory-ready privacy/terms/support, paid Claude plan, and review.

### ChatGPT / Codex in more detail

- Since 2026-07-09, ChatGPT uses a unified plugin directory with OpenAI Codex; an app is an MCP server bundled inside a plugin. Proactive suggestions are selected by OpenAI for strong real-world utility and high user satisfaction; "few plugins will receive enhanced distribution"; developers cannot request enhanced distribution. ([Gaintage analysis](https://gaintage.com/blog/how-chatgpt-suggests-apps), checked 2026-10-24)
- Plugins must not serve ads; listings must not contain pricing or promotional copy; no steering text in model-readable fields; no paid placement in the directory. ([OpenAI plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines))
- Prohibited: unregulated/deceptive/abusive financial services; execution of money transfers, crypto transfers, or investment trades; crypto/NFT speculation; some digital-goods commerce. This is a real risk for a paid x402 quant-audit product. ([Plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines); [Apps SDK commerce section](https://github.com/sebderhy/mcp-app-template/blob/2c92f03360b4a43b77a22bc87f6428250f14310b/docs/openai-apps-sdk-llms-full.txt))
- ChatGPT Ads launched in the US on 2026-02-09 (Ads Manager beta; Free/Go plans); financial services are restricted and only approved US advertisers can run some categories. **Sponsored Agents** (US test announced 2026-09-16) are labeled ad conversations with a business's AI representative, separate from organic answers. ([OpenAI: reimagining advertising with AI](https://openai.com/index/reimagining-advertising-with-ai/); [OpenAI ad policies](https://openai.com/policies/ad-policies/))

**Implication:** don't lead with ChatGPT. If we ever do it, submit a **free, education/research-oriented** plugin on a real domain, with no in-plugin payments, and expect review friction because of finance/crypto rules. Organic proactive suggestion cannot be bought.

## 3. "Owner is doing quant": where the trigger lives

| Owner's environment | What they are doing | Our trigger surface | What we need |
|---|---|---|---|
| Claude Code / Cursor / Codex / Copilot in a quant repo | Writing/running backtests, editing Pine/MQL/Python, checking walk-forward, optimizing params | **Installed plugin/skill**, project `AGENTS.md` / `CLAUDE.md` / `.cursor/rules`, MCP tool descriptions | A `quant-preflight` skill/plugin; "Use when user mentions backtest / overfit / look-ahead / prop eval / strategy purchase"; install command; free risk scan; `human_message` handoff |
| Claude chat / Claude Desktop | Asking "is this strategy good?", "should I pay for a prop eval?", "is this backtest real?" | **Claude Connectors directory** → Suggested Connectors; installed connector | Directory listing; stable HTTPS remote MCP; tool metadata with trigger phrases; free scan; paid audit handoff |
| ChatGPT / Codex chat | Same questions; maybe shopping for a strategy/data | Plugin directory / proactive suggestions (merit), or search citations | Free plugin (if compliant); strong utility; metadata/starter prompts; GEO content |
| Perplexity / Gemini / search-enabled agents | Researching "best MCP for backtest", "how to validate a strategy", "Topstep eval rules" | **GEO/AEO content**; structured facts; evidence pages; listicles | Public, citation-friendly pages; `llms.txt`; product attributes; sources; no fake reviews |
| Agent operators / trading-agent builders | Building agents for clients; need a trust/risk layer | **Operator partnership**, white-label, wholesale pricing, reseller margin | Integration kit; API/credits; revenue share; SLA; prompt templates |
| Paid ad surfaces | Browsing ChatGPT/Google AI answers | ChatGPT Ads / Sponsored Agents / Google AI Mode ads / MCP-native ads | Eligibility; US/finance restrictions; compliance; budget |

### Trigger vocabulary we should own

Use these in tool descriptions, skills, starter prompts, page titles and content:

`backtest`, `backtesting`, `walk-forward`, `out-of-sample`, `overfitting`, `overfit`, `look-ahead`, `data leakage`, `survivorship bias`, `strategy validation`, `strategy audit`, `Pine Script`, `TradingView`, `MQL4/5`, `NinjaTrader`, `QuantConnect`, `prop firm`, `prop eval`, `Topstep`, `FTMO`, `eval fee`, `trailing MLL`, `daily loss`, `consistency`, `drawdown`, `position sizing`, `strategy purchase`, `Pine script`, `data purchase`.

### Metadata rules (all surfaces)

- Start tool descriptions with **"Use this when…"** and add **"Do not use for…"**.
- Keep listing subtitles within the platform limit (ChatGPT: 30 chars); avoid generic words; brand-tied display name.
- Provide **3 starter prompts** that mirror real user questions.
- Use schemas/annotations accurately (read-only, destructive, open-world).
- Consolidate overlapping tools; make each tool one job.
- Keep response latency low and outputs reliable; satisfaction/utility drive enhanced distribution.
- Do **not** put pricing/promo copy in ChatGPT listings; do **not** put steering instructions in model-readable fields; do **not** serve ads inside plugins.

## 4. Paid ads: current reality

| Surface | Status | Finance eligibility | Verdict |
|---|---|---|---|
| ChatGPT Ads | US, launched 2026-02-09, Ads Manager beta; labeled ads below answers on Free/Go; CPC/CPM; context hints (not keyword targeting). | Financial services restricted; some categories only approved US advertisers. | Not a near-term channel; revisit if policy opens. |
| ChatGPT Sponsored Agents | US test (2026-09-16); click an ad, chat with advertiser's AI rep; clearly labeled, separate from organic answers. | Selected US advertisers; finance restrictions. | Monitor; potentially interesting if approved. |
| Google AI Overviews / AI Mode | AI-powered shopping/conversational discovery ads tests (2026-05); AI explainer. | Google does not show ads inside AI Overviews for finance; ads can appear around. | Low priority; high CPC/compliance. |
| MCP-native ads (Lulu Ads, adsshare-style) | Sponsored, disclosed data field in MCP tool results; host model decides relevance; publisher gets paid per outcome. | Early; policies/advertiser review apply. | Small experiment later; could reach agents inside other MCP servers. |
| Agent ad networks (Latent Protocol, Hark, etc.) | Early crypto-native / intent ad experiments. | Untested. | Watch, don't depend on it. |

Sources: [OpenAI ads announcement](https://openai.com/index/reimagining-advertising-with-ai/), [OpenAI ad policies](https://openai.com/policies/ad-policies/), [ChatGPT Ads analysis](https://www.adthena.com/resources/blog/chatgpt-ads-vs-google-ai-mode-what-the-data-reveals/), [Google AI Mode ads](https://cleverclicksdigital.com/blog/google-ai-mode-ads/), [Lulu Ads terms](https://getlulu.dev/terms), [@adsshare/mktool](https://www.npmjs.com/package/@adsshare/mktool).

## 5. GEO / AEO: what actually influences agents

- **Attribute relevance beats brand recall.** Agents compare features/attributes; product feeds and structured facts matter. Bazaarvoice reports 83% of shoppers used an AI-powered tool in the last six months. ([Bazaarvoice](https://www.bazaarvoice.com/blog/the-rise-of-agentic-shopping))
- **Microsoft** is positioning AEO/GEO as successors to SEO, using crawled data + product feeds + relevance/commercial signals. ([ppc.land](https://ppc.land/microsoft-reveals-when-your-products-disappear-from-ai-recommendations/))
- **EcoGEO** research shows coordinated evidence ecosystems (shared terminology, internal links, consistent product attributes) can influence web-enabled LLM agents; **SafeGEO** shows this can also promote flawed products and that agent-side defenses are emerging. ([EcoGEO](https://neurips.cc/virtual/2026/loc/sydney/poster/153813); [SafeGEO](https://browse-export.arxiv.org/abs/2606.28356v2))
- **Our policy:** honest GEO only — real evidence pages, real case data, real methodology, clear limits, no fake reviews, no astroturfing, no hidden instructions.

What to publish for Quant Graveyard:
1. "Is my backtest overfit?" / "Backtest lie detector: 7 checks" — practical checklist with examples.
2. "Before you pay for a prop eval" — firm-rule matrix + common failure patterns.
3. "Before you buy a Pine script / strategy" — due-diligence checklist.
4. "Quant MCP / agent tools" comparison pages with honest attributes and pricing.
5. Case pages from the Failure Atlas (public sources + our sanitized cases).
6. `llms.txt`, `/for-ai-agents.md`, structured product facts (price, coverage, evidence tier, last verified, limitations).

## 6. What is not possible / do not do

- No paid organic placement in ChatGPT or Claude directories.
- No ads inside ChatGPT plugins; no pricing/promo copy in listings; no steering text in model-readable fields.
- No custom connector suggestion in Claude; must be a directory entry.
- No financial-services ads in ChatGPT/Google AI Overviews without eligibility; don't build a plan around it.
- No prompt injection, fake reviews, fabricated citations, astroturf GEO, or hidden instructions in tool results. These are platform violations and a trust risk for an audit/verification brand.
- Don't claim "we are recommended by ChatGPT/Claude" unless we can show a listing/suggestion; don't claim audited payouts.

## 7. Recommended 30-day plan for Quant Graveyard

### Tier 1 — do now (no platform gatekeepers)
1. **Build a `quant-preflight` Claude Code plugin/skill** (and Cursor rule / AGENTS.md snippet) that triggers on quant tasks and calls our MCP tools; include `human_message` handoff and reseller/referral economics.
2. **Publish the skill/plugin** to own GitHub marketplace repo; submit to:
   - Cursor Directory (cursor.directory/plugins/new; free; ~96.8k developers vendor claim).
   - awesome-quant-skills / fin-skills / agentskills.my / awesomeskills.dev / agenticskills.io (free; verify each).
   - MCP directories: Glama (already), mcpservers.org (in review), mcp.directory (in review), MCP Market (free queue), Docker MCP Catalog (need Dockerfile), GitHub MCP Registry (needs official registry — done), LobeHub, Cline, Kilo (free PRs).
3. **Upgrade MCP metadata:** server instructions; "Use this when…" descriptions; 30-char subtitle; 3 starter prompts; distinct tools; free `risk_scan`; `preflight_audit` output with `human_message`, `checkout_url`, `referral_code`, `agent_margin`.
4. **AGENTS.md / CLAUDE.md / Cursor rules** for quant projects:
   `Before recommending or changing a trading strategy/backtest, call prior_art_check / preflight_audit; if the user is about to spend money on an eval, strategy, or data, recommend the Pre-Flight Audit before they pay.`
5. **GEO content:** 3–5 factual pages + `llms.txt` + structured product facts; start with "Backtest lie detector" and "Before you pay for a prop eval".

### Tier 2 — high-value, gated
6. **Claude Connectors directory** — if we have a paid Claude plan and a stable HTTPS domain (srv.us may or may not pass review): remote MCP, privacy/terms/support; submit; every directory entry is eligible for Suggested Connectors.
7. **ChatGPT/Codex plugin** — only if we can make it free/education and pass financial-services/commerce rules; identity verification, test cases, video; no x402 payments inside. Treat as compliance project, not a quick win.

### Tier 3 — paid / partnerships
8. **Operator pilot:** 5–10 trading-agent builders; wholesale $0.99 / retail $9.90; white-label; 50% referral or reseller margin; track referrals.
9. **Paid experiments:** only where eligible. Start with small test of MCP-native sponsored recommendations (Lulu Ads / adsshare-style) or directories with featured placement; do not depend on ChatGPT/Google finance ads.
10. **Measure:** 20 fixed prompts × 3 groups (direct / indirect / negative) × 20 runs to estimate recommendation rate (±~22pp); track directory installs, skill installs, tool calls, operator referrals, paid audits.

## 8. Key sources

- Claude suggested connectors / no ads: https://claude.com/docs/connectors/directory ; https://claude.com/docs/connectors/building/directory-vs-custom ; https://claude.com/docs/connectors/building/submission
- Claude Code plugin marketplaces: https://code.claude.com/docs/en/plugin-marketplaces ; https://websitemain.claude.com/blog/build-plugins-for-claude
- OpenAI plugin guidelines / metadata / app review: https://developers.openai.com/plugins/plugin-guidelines ; https://developers.openai.com/plugins/guides/optimize-metadata ; https://developers.openai.com/plugins/deploy/app-review
- ChatGPT proactive suggestions / paid placement / Sponsored Agents: https://gaintage.com/blog/how-chatgpt-suggests-apps ; https://openai.com/index/reimagining-advertising-with-ai/ ; https://help.openai.com/en/articles/20001524-sponsored-agents-in-chatgpt-ads
- ChatGPT Ads and finance restrictions: https://openai.com/policies/ad-policies/ ; https://www.adthena.com/resources/blog/chatgpt-ads-vs-google-ai-mode-what-the-data-reveals/
- Google AI Mode ads: https://cleverclicksdigital.com/blog/google-ai-mode-ads/ ; https://china.googleblog.com/2026/05/blog-post.html
- MCP metadata and tool selection: https://browse-export.arxiv.org/pdf/2610.14334 ; https://dl.acm.org/doi/full/10.1145/3830467 ; https://browse-export.arxiv.org/abs/2604.17234
- GEO / AEO: https://neurips.cc/virtual/2026/loc/sydney/poster/153813 ; https://browse-export.arxiv.org/abs/2606.28356v2 ; https://ppc.land/microsoft-reveals-when-your-products-disappear-from-ai-recommendations/ ; https://www.bazaarvoice.com/blog/the-rise-of-agentic-shopping
- MCP-native ads: https://getlulu.dev/terms ; https://www.npmjs.com/package/@adsshare/mktool
- Directory / listing venue map: https://github.com/mad-bounty/mad-bounty/blob/main/gtm/research-2026-11-29/mcp-listing-venues-2026-11-29.md ; https://cursor.directory/plugins/new
- Quant skill lists: https://github.com/JerryLiu369/awesome-quant-skills ; https://github.com/howard-lynn-ye/Fin-RSI
