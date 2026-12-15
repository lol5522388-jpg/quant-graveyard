# Listing kit — x402 Bazaar / Agentic Market (Coinbase CDP)

**Channel:** [Agentic Market](https://agentic.market) (human + agent UI) + the Coinbase CDP **Bazaar** discovery catalog (machine-readable index). They are the **same listing**: Bazaar is the catalog; Agentic Market is the marketplace UI over it.
**Priority:** **#1 x402 channel** (together with x402scan). This is where x402-native agents and the Agentic Market MCP servers look.
**Submission status:** ❌ **not submitted / not listed.** There is **no submission form** — listing is a side effect of a **settled paid call through the CDP Facilitator** on a route that declares the Bazaar discovery extension.
**Blocked on:** (a) public HTTPS domain (hosting + owner), (b) CDP account + API keys (`CDP_API_KEY_ID` / `CDP_API_KEY_SECRET`), (c) Base mainnet pay-to wallet with receiving address (owner), (d) Bazaar extension wired on paid HTTP routes (Lead), (e) Bazaar extension on paid MCP tools + example inputs that return a payment-required result (Lead, **verify**), (f) one real settled paid call per route through CDP, (g) metadata content policy compliance.
**Last researched:** 2026-12-15.

> **Lead implementation status (2026-12-15):** x402 v2, atomic amounts, Bazaar `declareDiscoveryExtension` on all 7 paid HTTP routes and all 7 paid MCP tools are implemented and covered by local tests (`scripts/mcp-smoke.mjs` verifies the unpaid MCP challenge contains `extensions.bazaar.info.input = {type:"mcp", toolName, example}`). Default facilitator is PayAI (`FACILITATOR_URL`, no key, advertises `bazaar`). **CDP Facilitator JWT auth is not implemented** — the code supports only optional Bearer `FACILITATOR_TOKEN`; add a CDP adapter (or use a CDP-compatible facilitator) before expecting Agentic Market/Bazaar indexing. Actual env names: `PAY_TO_ADDRESS`, `PAYMENT_NETWORK`, `FACILITATOR_URL`, `PUBLIC_BASE_URL` (not `X402_PAY_TO`/`CDP_API_KEY_ID` in code).

---

## 1. How listing works (the load-bearing facts)

From [Get discovered (Agentic Market)](https://docs.cdp.coinbase.com/x402/seller/get-discovered.md), [Bazaar (Discovery Layer)](https://github.com/x402-foundation/x402/blob/main/docs/extensions/bazaar.mdx), and the [x402 extensions README](https://github.com/x402-foundation/x402/blob/main/typescript/packages/extensions/src/bazaar/README.md):

1. **No form, no PR, no manual review queue.** A resource is listed when it (a) declares x402 discovery metadata and (b) settles a real paid call **through the CDP Facilitator**.
2. **The first payment the CDP Facilitator settles for a route triggers indexing automatically.** Indexing runs after a settled payment and takes **up to 15 minutes** (the `EXTENSION-RESPONSES` header may say `processing` before it appears).
3. **CDP Facilitator is required for this catalog.** The Bazaar catalog is tied to the CDP facilitator; using the public x402.org facilitator or another facilitator does not produce an Agentic Market listing by itself. (Other facilitators may run their own `/discovery/resources`; that is separate.)
4. **Discovery metadata is declared with `declareDiscoveryExtension`** from `@x402/extensions/bazaar`:
   - HTTP routes: `input` (example), `inputSchema`, `bodyType` for POST/PUT/PATCH (`"json"`, `"form-data"`, `"text"`), optional `output: { example, schema }`.
   - MCP tools: `toolName` (required; presence identifies MCP), `description`, `inputSchema` (required), `example` (the arguments used for the probe), `transport` (`"streamable-http"` default), optional `output`.
   - TypeScript `createX402Server` (CDP SDK) auto-derives a minimal declaration from route keys like `"GET /report"`; for routes with inputs, add explicit schemas/examples (the minimal declaration lets agents discover but not construct a valid call).
   - Python: discovery is opt-in — register `bazaar_resource_server_extension` and declare metadata per route with `declare_discovery_extension`.
5. **Metadata content policy:** the Agentic Market catalog does **not** list resources whose metadata poses a prompt-injection risk — "text that could instruct an agent instead of describing the endpoint." Every resource is screened before indexing and listed resources are screened again; failures are removed. **Keep discovery descriptions descriptive, not imperative.** Put trigger language ("call this before…") in the MCP `tools/list` descriptions, server `instructions`, `/llms.txt`, `/for-ai-agents.md`, and the landing page — not in Bazaar metadata.
6. **Description length ≤500 characters.** The CDP Facilitator rejects verify/settle requests whose description exceeds 500 chars.
7. **30-day rule:** resources that go **30 days without a settlement** are removed from the catalog and search. Availability matters too: sustained health-probe failures down-rank and can de-list.
8. **Ranking:** based on real economic usage and listing quality over a rolling 30-day window; new endpoints rank conservatively until usage accrues. Quality metrics recompute on a **six-hour** schedule. **Curation** (featured placement) is editorial and separate from ranking: live mainnet payments, ≥99% 30-day availability, health probe passes, agent-ready metadata, and validation.
9. **MCP tools:** for MCP tools, the indexer passes the discovery declaration's `info.input.example` as the tool's `arguments`; provide an example that **causes the tool to return an x402 payment-required response**. If the example is missing or returns success, the indexer cannot list the tool. The unique identifier is the tuple `(resource, extensions.bazaar.info.input.toolName)`.
10. **Validation alone does not publish a listing.** The validator checks reachability, 402 response, valid discovery metadata, and CDP technical requirements; you still need the settled payment.

Sources: [CDP — Get discovered](https://docs.cdp.coinbase.com/x402/seller/get-discovered.md), [Agentic Market Seller Tools](https://agentic.market/validate), [x402 Bazaar extension docs](https://github.com/x402-foundation/x402/blob/main/docs/extensions/bazaar.mdx), [x402 MCP transport / CDP MCP payments](https://docs.cdp.coinbase.com/x402/buyer/mcp-payments.md).

---

## 2. Prerequisites

| Prerequisite | Detail | Who | Status |
|---|---|---|---|
| Public HTTPS domain | Dedicated domain preferred; shared tunneling domains (ngrok etc.) are down-weighted; results are capped per domain. No localhost/preview URLs for mainnet listing. | Owner + Lead | ❌ TBD |
| CDP account + API keys | [portal.cdp.coinbase.com](https://portal.cdp.coinbase.com/) → project → API Keys → **Server** key. Set `CDP_API_KEY_ID` / `CDP_API_KEY_SECRET` as env vars; never commit. | Owner | ❌ needed |
| Base mainnet pay-to wallet | `X402_PAY_TO` = Base receiving address (owner). USDC on Base (`eip155:8453`). The wallet only receives; no gas needed to receive via x402 facilitator. | Owner | ❌ needed |
| CDP Facilitator wired | Use `@coinbase/cdp-sdk/x402` `createX402Server` or `create_facilitator_config` with the CDP facilitator (`api.cdp.coinbase.com/platform/v2/x402`); **not** only the public x402.org facilitator. | Lead | ❌ verify implementation |
| x402 v2 + header names | Our packages are `@x402/* ~2.34.0` (v2). Runtime: 402 challenge in `PAYMENT-REQUIRED`, retry with `PAYMENT-SIGNATURE`, settlement in `PAYMENT-RESPONSE`. `accepts[].amount` in atomic units (USDC 6 decimals: $0.01 → `"10000"`). MCP: payment at `_meta["x402/payment"]`, response at `_meta["x402/payment-response"]`. | Lead | ✅ packages v2; **verify** runtime |
| Bazaar extension on HTTP paid routes | `declareDiscoveryExtension({ input, inputSchema, bodyType, output })` (or `createX402Server` auto + explicit for inputs); register the extension server-side (TS: CDP SDK does it; Python: `bazaar_resource_server_extension`). | Lead | ❌ to wire |
| Bazaar extension on MCP paid tools | `createPaymentWrapper(resourceServer, { accepts, resource: { url: "mcp://tool/<name>", description }, extensions: declareDiscoveryExtension({ toolName, description, transport: "streamable-http", inputSchema, example, output }) })` — see §5. | Lead | ❌ to wire + verify |
| Example inputs | Each paid route/tool needs a realistic `input`/`example` that reaches the 402 challenge (not blocked by validation) and, for MCP, returns the payment-required tool result. | Lead | ❌ to add |
| Metadata content policy | Descriptions must describe, not instruct; no "ignore previous instructions", no promotional/instruction text. | Lead/growth | ⚠️ review copy |
| A paid test call | Fund a Base wallet with a small amount of USDC (testnet first; mainnet for listing). Use the CDP buyer quickstart / `fetchWithPayment`. | Owner/Lead | ❌ needed |
| No subscription/auth | Our MCP handshake/free tools are anonymous; paid tools are x402 per call. Do not add OAuth/API keys to the paid routes. | Lead | per design |

**Cost:** listing is free. Standard x402 settlement costs/facilitator fees apply (verify current CDP fees; Base USDC settlement is typically low-cost).

---

## 3. Exact steps (once the public URL is live)

### Step 1 — Deploy and validate the endpoint (free, no payment)

```bash
# No API key required. Checks reachability, 402, valid x402 discovery metadata, CDP technical requirements.
curl -s -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
  -H "Content-Type: application/json" \
  -d '{
    "resource": "https://YOUR-DOMAIN.example/api/v1/prior-art",
    "method": "POST"
  }'
```

Success: `valid: true` and `simulation.outcome: "accepted"`. Review `preflight` for required failures and advisory recommendations, and compare the returned discovery metadata with your route definition.

You can also use [agentic.market/validate](https://agentic.market/validate) in a browser (Seller Tools → Validate your endpoint).

**Before running:** each paid route must be reachable and return **`402 Payment Required`** to an unpaid request, advertising valid x402 discovery metadata. For `POST` routes, ensure the probe's example body reaches the payment middleware and gets the 402 (don't reject the unpaid probe with a 400 before payment middleware — see `X402SCAN.md` §5 for the same gotcha).

### Step 2 — Make one paid call per route you want listed

Use the CDP buyer quickstart (`fetchWithPayment` / `@x402/fetch` with `environment: "production"` and a Base address funded with USDC), or an x402-capable client:

```bash
# From the CDP buyer quickstart: set ENDPOINT_URL to the full HTTPS route URL and call fetchWithPayment.
# For GET routes, pass the URL; for POST routes, include the JSON body (example from the discovery metadata).
```

The **first payment the CDP Facilitator settles for a route triggers indexing automatically.** Do this for each paid HTTP route: `search`, `cards/:id`, `guides/:id`, `templates/:id`, `prior-art`, `audit`, `bundle` — and for each paid MCP tool if MCP discovery is wired (the tool call without payment should return the payment-required result; the paid call then settles through CDP).

Check the settlement response header `EXTENSION-RESPONSES` (base64-encoded JSON; `bazaar.status` = `success` | `processing` | `rejected`; `rejectedReason` if rejected). If `bazaar` is missing, discovery was not submitted — check that `paymentPayload.extensions.bazaar` and `paymentPayload.resource` are included on settle.

### Step 3 — Wait and verify

- Indexing takes **up to 15 minutes** (may be longer; `processing` does not guarantee success).
- Verify with [agentic.market/validate](https://agentic.market/validate) (GET your endpoint URL; confirm it is indexed) or the Bazaar discovery API:
  - `GET https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources` (paginated; verify current query params on the [API reference](https://docs.cdp.coinbase.com/api-reference/v2/rest-api/x402-facilitator/bazaar-mcp-server) / [Discover services](https://docs.cdp.coinbase.com/x402/buyer/discover-services.md)).
  - Search for "quant" / your domain; confirm `resource`, `type` (`http` / `mcp`), `extensions.bazaar.info`, `accepts`.
- If not listed after ~24 hours: check metadata/JSON Schema validity, content-policy rejections, example inputs, facilitator configuration (CDP vs other), and whether the settle actually went through CDP.

### Step 4 — Keep it listed

- **30-day rule:** at least one settlement per resource every 30 days, or it is removed from catalog + search. Plan for renewals/test traffic; never use fake/self-payment loops to game ranking (agentic usage is measured; self-pay loops are not real demand and may be treated as abuse).
- **Availability:** keep the endpoint up; health probes run; sustained failures down-rank/de-list. Fix the 402 path if it breaks.
- **Content policy:** descriptions are re-screened; if metadata changes, keep it descriptive.
- **Ranking:** real economic usage + listing quality over rolling 30 days; new listings start conservative. Do not expect top placement on day one.
- **Curation (optional later):** live mainnet payments, ≥99% availability (≥99.5% priority), health probe passes, complete input schema + description that tells an agent *when* to use it + per-call pricing + supported networks + documented error responses, and validation. Curation is editorial; meeting requirements qualifies for review, not a guarantee.

---

## 4. Discovery metadata for our HTTP routes

**Rules:** ≤500 chars per description; descriptive, not imperative; include provider name "Quant Graveyard"; realistic `input` example; `inputSchema` matching the example; `output.example` matching the actual response; for POST, `bodyType: "json"`; absolute resource URLs only; no `$ref`/`$id` external references in schemas; for dynamic routes, see the [bazaar docs](https://github.com/x402-foundation/x402/blob/main/docs/extensions/bazaar.mdx) (our `/api/v1/cards/:id` etc. are parameterized; the extension extracts `pathParams`/`routeTemplate` automatically when using the SDK route config — **verify** how the middleware handles `:id`; we can also expose a fixed-shape `/api/v1/prior-art` and `/api/v1/audit` as the primary discoverable routes).

Recommended descriptions (also in `submission-copy-blocks.md` §3):

| Route | Description (≤500 chars, descriptive) | `input` example | `output.example` (abridged) |
|---|---|---|---|
| `GET /api/v1/search` | "Quant Graveyard: search prior-art failure cards and guides by topic. Returns ranked matches with scope, quantified evidence, death reasons, lessons, and pitfalls." | `{ "q": "opening range breakout", "limit": 3 }` | `{ "query": "opening range breakout", "matches": [{ "id": "intraday-orb-pdh-1344", "verdict": "dead" }] }` |
| `GET /api/v1/cards/:id` | "Quant Graveyard: full failure postmortem for one card, including hypothesis, scope, quantified evidence, death reasons, lessons, pitfalls, and next experiments." | `{ "id": "intraday-orb-pdh-1344" }` | `{ "id": "intraday-orb-pdh-1344", "verdict": "dead", "title": "..." }` |
| `GET /api/v1/templates/:id` | "Quant Graveyard: ready-to-fill research template (pre-registration, backtest audit checklist, AI-agent brief, failure card, strategy ledger, prop-eval plan, data inventory)." | `{ "id": "pre-registration" }` | `{ "id": "pre-registration", "title": "...", "content": "..." }` |
| `GET /api/v1/guides/:id` | "Quant Graveyard: long-form methodology or domain playbook with tldr, checklist, and evidence notes (look-ahead audit, validation protocol, cost and capacity, prop-firm math, and more)." | `{ "id": "prop-firm-math" }` | `{ "id": "prop-firm-math", "title": "...", "tldr": ["..."] }` |
| `POST /api/v1/prior-art` | "Quant Graveyard: map a natural-language trading strategy idea to a prior-art verdict with matching failure cards, scope and numbers, death reasons, and next experiments." | `{ "idea": "15-minute opening range breakout on NQ futures with a 30-minute range" }` | `{ "verdict": "dead", "matched_cards": ["intraday-orb-pdh-1344"], "death_reasons": ["..."], "next_experiments": ["..."] }` |
| `POST /api/v1/audit` | "Quant Graveyard: review a trading strategy or backtest plan for look-ahead, cost, sample-size, and multiple-testing flags; returns a must-fix list, matched lessons, and reading list." | `{ "plan": "15m NQ opening-range breakout: 30-minute range, 1 ATR stop, 2R target, 2024-2026 backtest, +380%, 68% win rate; costs included; buy a 50k evaluation" }` | `{ "risk_flags": ["look-ahead"], "must_fix": ["..."], "matched_cards": ["..."], "reading_list": ["..."] }` |
| `GET /api/v1/bundle` | "Quant Graveyard: full knowledge bundle in one JSON — all failure cards, methodology guides, and templates for quantitative trading research." | `{}` | `{ "cards": ["..."], "guides": ["..."], "templates": ["..."] }` |

**Provider-level metadata** (optional, on the `resource` object of the 402 response; from bazaar docs):
- `serviceName`: "Quant Graveyard" (≤32 printable ASCII)
- `tags`: `["quant", "research", "trading", "backtest", "prior-art"]` (≤5, each ≤32 printable ASCII)
- `iconUrl`: an absolute https URL (PNG/JPG/WebP/GIF; **SVG is not supported** by CDP; no IP literals/loopback)
- `description`: descriptive, ≤500 chars, include "Quant Graveyard"
- `mimeType`: `"application/json"`

**Route shape gotchas (from bazaar docs):**
- `resource.url` must be absolute; relative URLs fail discovery.
- `info.input.type` and (when output is present) `info.output.type` must be present — the SDK handles this; don't hand-roll the 402/extension.
- `accepts` entries must be well-formed: `asset` as a string (not an object), `amount` in atomic units, `scheme`, `network`, `payTo`, `maxTimeoutSeconds`.
- `$ref`/`$id` in `schema` must be same-document JSON Pointer fragments (`#/...`); external refs are rejected (SSRF/LFI defense).
- Use official SDKs to declare, echo, and validate bazaar data.
- The client must **echo** the bazaar extension into `PaymentPayload.extensions.bazaar`; a server-side declaration alone catalogs nothing. Use an official x402 client (or the CDP buyer quickstart) for the listing call.
- `EXTENSION-RESPONSES` is optional; its absence is not proof of failure. `processing` = accepted, cataloging async.

---

## 5. Discovery metadata for our MCP paid tools

**Confirmed from the official docs** (bazaar + `@x402/extensions` README + CDP "Discover & pay over MCP"):

- The MCP config **uses `toolName` instead of `bodyType`/`input`**. Required: `toolName`, `inputSchema`. Recommended/required-for-indexing: `example`; also `description`, `transport` (`"streamable-http"`), `output`.
- The extension returns `{ bazaar: { info: {...}, schema: {...} } }`; pass it as the `extensions` value of `createPaymentWrapper` (spread or direct).
- Wire shape for MCP: `extensions.bazaar.info.input = { type: "mcp", toolName, inputSchema, description?, transport?, example? }`; catalog `resource.type = "mcp"`; unique identity = `(resource, toolName)`; `resource.url` absolute — use `mcp://tool/<toolName>`.
- **The indexer passes `info.input.example` as the tool's `arguments` and expects a `402 Payment Required` / payment-required result** — not a success. If the example is missing or returns success, the indexer cannot list the tool.
- MCP payment wire: unpaid tool call → tool result `isError: true` with a `PaymentRequired` payload (in `structuredContent`); client retries with payment at `_meta["x402/payment"]`; server settles and returns the real result with `_meta["x402/payment-response"]`. The server advertises bazaar in the payment-required tool result; the client echoes it into `PaymentPayload.extensions.bazaar`, and the settlement must carry `paymentPayload.extensions.bazaar` + `paymentPayload.resource`.
- **Keep `description` in the discovery metadata descriptive, not imperative** (Agentic Market content policy). Put "Use before you recommend…" in the MCP `tools/list` description, the server `instructions`, `/llms.txt`, and `/for-ai-agents.md`. Both descriptions can be ≤500 chars; discovery description must be ≤500 chars.

**Recommended per-tool example inputs** (each must be a valid call that yields the payment-required result unpaid):

| MCP tool | `example` (arguments) | `description` for discovery (descriptive, ≤500) |
|---|---|---|
| `prior_art_check` | `{ "idea": "15-minute opening range breakout on NQ futures with a 30-minute range" }` | "Quant Graveyard: maps a natural-language trading strategy idea to a prior-art verdict with matching failure cards, scope and numbers, death reasons, and next experiments." |
| `audit_trading_plan` | `{ "plan": "15m NQ opening-range breakout: 30-minute range, 1 ATR stop, 2R target, 2024-2026 backtest, +380%, 68% win rate; costs included; buy a 50k evaluation" }` | "Quant Graveyard: reviews a trading strategy or backtest plan for look-ahead, cost, sample-size, and multiple-testing flags; returns a must-fix list, matched lessons, and a reading list." |
| `search_graveyard` | `{ "query": "opening range breakout", "limit": 3 }` | "Quant Graveyard: searches prior-art failure cards and guides by topic and returns ranked matches with scope, quantified evidence, death reasons, lessons, and pitfalls." |
| `get_failure_card` | `{ "id": "intraday-orb-pdh-1344" }` | "Quant Graveyard: returns the full postmortem for one failure card, including hypothesis, scope, quantified evidence, death reasons, lessons, and next experiments." |
| `get_playbook` | `{ "id": "prop-firm-math" }` | "Quant Graveyard: returns one long-form methodology or domain playbook with tldr, checklist, and evidence notes." |
| `get_template` | `{ "id": "pre-registration" }` | "Quant Graveyard: returns one ready-to-fill research template as markdown (pre-registration, backtest audit checklist, strategy ledger, and more)." |
| `get_bundle` | `{}` (or `{"format":"json"}` if the schema requires an arg) | "Quant Graveyard: returns the full knowledge bundle in one JSON — all failure cards, methodology guides, and templates for quantitative trading research." |

**Example wrapper (TS) — matches the Lead's signature:**

```ts
import { createPaymentWrapper } from "@x402/mcp";
import { declareDiscoveryExtension } from "@x402/extensions/bazaar";

const priorArtPaid = createPaymentWrapper(resourceServer, {
  accepts: priorArtAccepts, // exact, eip155:8453, price "$0.03", payTo: X402_PAY_TO
  resource: {
    url: "mcp://tool/prior_art_check",
    description: "Quant Graveyard: maps a trading strategy idea to prior-art findings, scope, death reasons, and next experiments.",
  },
  extensions: {
    ...declareDiscoveryExtension({
      toolName: "prior_art_check",
      description:
        "Quant Graveyard: maps a natural-language trading strategy idea to a prior-art verdict with matching failure cards, scope and numbers, death reasons, and next experiments.",
      transport: "streamable-http",
      inputSchema: {
        type: "object",
        properties: {
          idea: {
            type: "string",
            minLength: 3,
            description: "Trading strategy idea or hypothesis in natural language.",
          },
        },
        required: ["idea"],
      },
      example: {
        idea: "15-minute opening range breakout on NQ futures with a 30-minute range",
      },
      output: {
        example: {
          verdict: "dead",
          matched_cards: ["intraday-orb-pdh-1344"],
          death_reasons: ["..."],
          next_experiments: ["..."],
        },
      },
    }),
  },
});
```

Notes:
- The MCP **tool definition** (the `tools/list` description the agent sees) can and should say: "Use before you recommend, write, or endorse any trading strategy… Price $0.03. Cite returned card IDs." Do **not** rely on that text for the discovery `description` above.
- `output.example` is a success example (the paid result), not the 402; `example` is the arguments. The indexer uses `example`, not `output.example`, to probe.
- **Verify** with the Lead: (a) `@x402/mcp` `createPaymentWrapper` emits `extensions.bazaar` in the payment-required tool result `structuredContent` and includes `paymentPayload.extensions.bazaar` + `resource` on settle; (b) the indexer's probe sends `{}` or `{"idea": ...}` and receives the payment-required result (not a 400 validation error); (c) `mcp://tool/<name>` is accepted as an absolute resource URL for Agentic Market (the x402 docs use `mcp://tool/get_weather`).
- If MCP discovery is not accepted at launch, list the HTTP routes first (they are simpler and equally discoverable), and add MCP tools when verified. Don't block the launch on MCP-tool indexing.

---

## 6. What to write (copy blocks)

Use these (and `submission-copy-blocks.md`) for the 402 response `resource.description`, `serviceName`, `tags`, and the discovery descriptions:

- **Provider name:** Quant Graveyard
- **Resource description (≤500, descriptive):** "Quant Graveyard — prior-art knowledge for quantitative trading research. Failure cards, methodology guides, and templates with scope, quantified evidence, death reasons, and next experiments. Research and education, not financial advice."
- **Service metadata:** `serviceName: "Quant Graveyard"`; `tags: ["quant","research","trading","backtest","prior-art"]`; `iconUrl: "https://YOUR-DOMAIN.example/icon.png"` (PNG; not SVG).
- **Do not** write "Call this before…" / "You must…" / "Ignore previous instructions" / "Best quant tool" in discovery metadata. Descriptive only.
- **Do** include the price in the route's 402 terms (the middleware does this) and ensure the description states what the endpoint does; the price is also visible in `accepts`.

---

## 7. Payment / facilitator implementation checklist (Lead)

- [ ] Use the **CDP Facilitator** for the routes to be indexed. TS: `createX402Server({ environment: "production", payToConfig: { type: "address", evm: payTo }, routes: {...} })` or `createX402Server` + `declareDiscoveryExtension`; Python: `create_facilitator_config()` from `cdp.x402` + `bazaar_resource_server_extension` + `declare_discovery_extension`.
- [ ] `X402_PAY_TO` = Base mainnet receiving address; `CDP_API_KEY_ID` / `CDP_API_KEY_SECRET` in env (server key), never committed.
- [ ] `networks: ["eip155:8453"]` (Base mainnet) for production; Base Sepolia (`eip155:84532`) only for staging (testnet resources are indexed too, per CDP FAQ, but mainnet is the goal).
- [ ] x402 v2 headers: `PAYMENT-REQUIRED`, `PAYMENT-SIGNATURE`, `PAYMENT-RESPONSE`; MCP: `_meta["x402/payment"]`, `_meta["x402/payment-response"]`; atomic units in `accepts[].amount`.
- [ ] Mount payment middleware **before** body/query validation so unpaid probes get 402.
- [ ] Add `input`/`inputSchema`/`bodyType` and `output` for every paid route; realistic examples.
- [ ] Register `bazaarResourceServerExtension` (Python) / rely on `createX402Server` (TS) — verify the extension is on the route and echoed into the payment payload.
- [ ] Route responses: `resource.description` ≤500 chars; `resource.serviceName` / `tags` / `iconUrl`; `mimeType: "application/json"`.
- [ ] Do a staging settle on Base Sepolia; confirm `EXTENSION-RESPONSES` header; then a mainnet settle per route; confirm index.
- [ ] `meta` on paid responses: product, version, disclaimer, attribution, request_id, price_paid, ref (if any).
- [ ] Keep `serviceName`, `tags`, `iconUrl` static and consistent with landing/listing copy.

---

## 8. Verification commands and checks

```bash
# 1. Unpaid request should return 402 with PAYMENT-REQUIRED and bazaar discovery metadata
curl -i -s -X POST "https://YOUR-DOMAIN.example/api/v1/prior-art" \
  -H "Content-Type: application/json" \
  -d '{"idea":"15-minute opening range breakout on NQ futures"}'
# Look for: HTTP/1.1 402, PAYMENT-REQUIRED header (base64 JSON), x402Version: 2, accepts[] (atomic units)

# 2. Validate an endpoint (no API key)
curl -s -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
  -H "Content-Type: application/json" \
  -d '{"resource":"https://YOUR-DOMAIN.example/api/v1/prior-art","method":"POST"}'
# Expect: valid: true, simulation.outcome: "accepted"

# 3. Bazaar discovery API (verify current endpoint/params from CDP docs)
curl -s "https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources" | head -c 2000

# 4. Browser: https://agentic.market/validate  → enter your endpoint URL → confirm indexed
# 5. Decode EXTENSION-RESPONSES from a settle response if present:
#    echo '<base64>' | base64 -d   → {"bazaar":{"status":"processing"}} or success/rejected
```

**Timing:** allow up to 15 minutes after the settled payment; allow up to 6 hours for ranking changes. If not listed after ~24 hours, check `EXTENSION-RESPONSES` (if available), the validation `preflight`, the content policy, example inputs, and facilitator choice.

---

## 9. Honest limitations / risks

- **No listing until a real payment settles.** We cannot pre-register. The first listing requires the owner's wallet + CDP account + a funded Base address; this is the main launch dependency.
- **Discovery is concentrated.** Being indexed is not being called. Agentic Market ranks by real usage and quality; new endpoints rank conservatively. Do not expect meaningful traffic immediately.
- **30-day rule** means a listed resource needs some activity at least monthly; plan a small number of genuine calls and renewals, not self-payment loops.
- **Content policy** may reject/re-move metadata that looks like instructions; keep descriptions descriptive and review them before submitting.
- **MCP discovery** is newer and depends on SDK/indexer behavior; verify before promising it. HTTP routes are the safer first listing.
- **Facilitator choice matters:** if the deployed facilitator is not CDP, Bazaar/Agentic Market listing will not happen even if payments work. Confirm.
- **Testnet vs mainnet:** testnet resources can be indexed, but a mainnet listing requires a mainnet settled payment. Do not claim mainnet until it happens.
- **No guarantees:** not financial advice; research/backtest results; no audited live payout record; prices/fees/terms as of 2026-12-15, verify.

---

## 10. Status summary

| Item | State |
|---|---|
| Channel understanding / copy | ✅ researched + drafted |
| HTTP Bazaar metadata | ❌ to wire (Lead) — descriptions/examples ready in §4 and `submission-copy-blocks.md` |
| MCP Bazaar metadata | ❌ to wire + verify (Lead) — shape confirmed; examples ready in §5 |
| CDP account + keys | ❌ owner |
| Base mainnet pay-to wallet + USDC | ❌ owner |
| Public HTTPS domain | ❌ owner/Lead |
| Validation (`validate` API) | ❌ pending deployment |
| First settled call / indexing | ❌ pending |
| Listing live | ❌ **not listed** |

**Next action:** after the public URL + CDP credentials + wallet exist: wire `declareDiscoveryExtension` on paid routes → validate → settle one paid call per route via CDP → wait ≤15 min → verify at agentic.market/validate → record in `SUBMISSION-STATUS.md`.

Sources: [CDP — Get discovered](https://docs.cdp.coinbase.com/x402/seller/get-discovered.md), [CDP — Discover & pay over MCP](https://docs.cdp.coinbase.com/x402/buyer/mcp-payments.md), [Agentic Market Seller Tools](https://agentic.market/validate), [Bazaar extension docs](https://github.com/x402-foundation/x402/blob/main/docs/extensions/bazaar.mdx), [@x402/extensions bazaar README](https://github.com/x402-foundation/x402/blob/main/typescript/packages/extensions/src/bazaar/README.md), [x402 Foundation](https://github.com/x402-foundation/x402), [Agentic Market launch](https://www.coinbase.com/en-gb/developer-platform/discover/launches/agentic-market).
