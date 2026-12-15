# Listing kit — x402scan

**Channel:** [x402scan.com](https://x402scan.com) — an x402 ecosystem explorer and discovery index run by Merit Systems (creators of AgentCash and mppscan). It crawls OpenAPI documents, probes paid operations, and publishes listings that agents and humans browse. **AgentCash** (Merit's agent CLI/skill) discovers services from x402scan and mppscan.
**Priority:** **#2 x402 channel** (with Agentic Market/Bazaar). Human-reviewable, free, and relevant for x402-native buyers.
**Submission status:** ❌ **not registered / not listed** as of 2026-12-15.
**Blocked on:** public HTTPS origin at its **final** URL (hosting + owner), complete `/openapi.json` (Lead), wallet for SIWX signing (owner/Lead; an unfunded wallet may work per community notes — **verify**), owner approval to register (registration is an approval gate), and a clean discovery/probe audit.
**Last researched:** 2026-12-15.

---

## 1. How x402scan discovery works

From the [x402scan discovery spec](https://www.x402scan.com/discovery/spec.md), [quickstart](https://www.x402scan.com/discovery/quickstart), [AgentCash discovery docs](https://agentcash.dev/docs/discovery.md), [Agentcash Discovery v1 specification](https://unpkg.com/@agentcash/discovery@1.7.5/docs/SPECIFICATION.md), and [AgentCash merchants guide](https://agentcash.dev/merchants.md):

- **OpenAPI is the canonical discovery format**, expected at `GET /openapi.json` on the origin. x402scan crawls the origin's `/openapi.json`, probes each discovered paid route, and indexes the ones that pass.
- Discovery order: caller-supplied OpenAPI override → `GET /openapi.json`. Legacy `/.well-known/x402` is **no longer parsed** by the AgentCash discovery runtime (it may emit a migration warning); other directories (x402-list, true402, etc.) may still read it. Put the canonical contract in `/openapi.json`.
- **Resource identity:** `origin + method + path` (e.g. `https://host POST /api/v1/prior-art`). Paths must start with `/`, no query/fragment/trailing slash (except `/`); methods uppercase.
- **Paid vs free ops:**
  - Paid (x402): `x-payment-info` **and** `responses.402` → probed and registered.
  - Identity-gated (SIWX): `security: [{ "siwx": [] }]` (or a security scheme marked `x-agentcash-auth-kind: "siwx"`) → registered as free, no probe.
  - Free/public: `security: []` → skipped by the scanner.
  - Unclassified (nothing): probed; may fail if not x402.
- **Registration is a gate:** the quickstart says the agent runs discovery and probes, then **stops and asks the user before registering** — "registering publishes a listing agents will call and pay for." The registration workflow requires the implementation to be done and live at its **final public origin** (not localhost, not a preview deployment, not a partial route set) and discovery + probe audits clean against the deployed URL. If the human declines, hand off `https://x402scan.com/resources/register` and stop.
- **Registration path:** the human/operator goes to [x402scan.com/resources/register](https://www.x402scan.com/resources/register) (the "Add API" page), or an agent with SIWX + the AgentCash MCP `fetch_with_auth` tool registers via the API:
  - `POST https://x402scan.com/api/x402/registry/register-origin` with body `{ "origin": "https://YOUR-DOMAIN.example" }` — **requires SIWX wallet authentication** (provided automatically by `fetch_with_auth`). Source: x402scan discovery spec ("Registration gate").
  - Community field notes (Nov 2026) also describe `POST /api/x402/registry/register` with `{ "url": ... }`, one route per call, signed with SIWX (EIP-191), unfunded key fine. **Verify** which endpoint is current at submission time; the spec's `register-origin` is the documented one.
  - Registration creates a **public listing**; there is an approval step in the workflow. Do not register until the owner approves.
- **Cost:** free. No listing fee.
- **What x402scan captures:** route pricing/terms, `x-guidance`, request/response schemas, probe results; listings appear in the explorer and are used by agents (AgentCash).

Sources: [x402scan discovery spec](https://www.x402scan.com/discovery/spec.md), [x402scan quickstart](https://www.x402scan.com/discovery/quickstart), [x402scan resources/register](https://www.x402scan.com/resources/register), [AgentCash discovery docs](https://agentcash.dev/docs/discovery.md), [AgentCash merchants guide](https://agentcash.dev/merchants.md), [Agentcash Discovery v1 spec](https://unpkg.com/@agentcash/discovery@1.7.5/docs/SPECIFICATION.md), [AgentCash discovering endpoints](https://agentcash.dev/docs/discovering-endpoints.md), [x402scan repo](https://github.com/merit-systems/x402scan).

---

## 2. `/openapi.json` requirements (the make-or-break artifact)

### 2.1 Top level

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Quant Graveyard",
    "version": "1.0.0",
    "description": "Prior-art knowledge API for quant research: failure cards, guides, and plan audits.",
    "x-guidance": "Free catalog, preview and sample at /api/v1/*. Paid calls are $0.01-$0.25 via x402 (USDC on Base). Read /for-ai-agents.md and /llms.txt before calling; cite returned card IDs.",
    "contact": { "email": "{{CONTACT_EMAIL}}" }
  },
  "x-agentcash-guidance": { "llmsTxtUrl": "https://YOUR-DOMAIN.example/llms.txt" },
  "paths": { }
}
```

Required by the profiles: `openapi`, `info.title`, `info.version`, `paths` (and an effective `security` per op). x402scan additionally expects `info.x-guidance`; `info.contact.email` is recommended (used for ownership verification and merchant features). Optionally `x-agentcash-provenance.ownershipProofs`.

### 2.2 Per operation

Required/recommended:

- `operationId` (recommended; x402scan examples include it), `summary` **or** `description` (required), `tags` (optional).
- `security`: **`[]` on both paid and free operations** (meaning no API-key/OAuth auth; payment is declared separately by `x-payment-info`). Agentcash derives `paid` from `security: []` + `x-payment-info`, and `unprotected` from `security: []` without payment. x402scan treats ops with `x-payment-info` + `responses.402` as paid and probes them; free ops with `security: []` are skipped.
- Input schema: `requestBody.content["application/json"].schema` for POST; `parameters[]` with `in: "query"` / `"path"` and a `schema` for GET/path params. x402scan's "Input/Output Schema Missing" error means you must provide both.
- Output schema: `responses.200.content["application/json"].schema` (include `required` fields and nested objects).
- Paid: `x-payment-info` + `responses["402"]: { "description": "Payment Required" }`.

### 2.3 `x-payment-info` — exact shape

```json
"x-payment-info": {
  "price": { "mode": "fixed", "currency": "USD", "amount": "0.03" },
  "protocols": [{ "x402": {} }]
}
```

Normative rules (Agentcash Discovery v1 spec §7):

- `price.mode` **MUST** be `"fixed"` or `"dynamic"`.
- Fixed prices **MUST** include `amount` (decimal USD string).
- Dynamic prices **SHOULD** include `min` and `max` (e.g. `{ "mode": "dynamic", "currency": "USD", "min": "0.01", "max": "0.25" }`).
- `currency`, when present, SHOULD be an ISO 4217 uppercase code (`"USD"`).
- `protocols` SHOULD list protocol objects; unknown protocol keys MUST be ignored. For us: `[{ "x402": {} }]` only. Add `{ "mpp": {...} }` only if MPP is actually implemented (it is not in v1).
- **Use `amount`, not `value`.** OpenAPI `price.amount` is **decimal USD** (e.g. `"0.01"`, `"0.03"`, `"0.25"`; `"0.010000"` is also decimal and acceptable). Do **not** use atomic units here.
- Runtime 402 `accepts[].amount` is **USDC atomic units** (6 decimals): $0.01 → `"10000"`, $0.02 → `"20000"`, $0.03 → `"30000"`, $0.25 → `"250000"`.

### 2.4 Example paid operation (POST)

```json
"/api/v1/prior-art": {
  "post": {
    "operationId": "priorArtCheck",
    "summary": "Prior-art check for a trading strategy idea",
    "description": "Maps a natural-language trading strategy idea to a prior-art verdict, matching failure cards with scope and numbers, main death reasons, and next experiments.",
    "tags": ["prior-art"],
    "security": [],
    "x-payment-info": {
      "price": { "mode": "fixed", "currency": "USD", "amount": "0.03" },
      "protocols": [{ "x402": {} }]
    },
    "requestBody": {
      "required": true,
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "required": ["idea"],
            "properties": {
              "idea": { "type": "string", "minLength": 3, "description": "Strategy idea or hypothesis in natural language." }
            }
          }
        }
      }
    },
    "responses": {
      "200": {
        "description": "Prior-art verdict",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "required": ["verdict"],
              "properties": {
                "verdict": { "type": "string", "enum": ["dead", "cost-wall", "weak", "regime-dependent", "insufficient-data", "not-recommended"] },
                "matched_cards": { "type": "array", "items": { "type": "string" } },
                "death_reasons": { "type": "array", "items": { "type": "string" } },
                "next_experiments": { "type": "array", "items": { "type": "string" } }
              }
            }
          }
        }
      },
      "402": { "description": "Payment Required" }
    }
  }
}
```

A free GET operation looks the same without `x-payment-info` and without `responses.402`, keeping `security: []`:

```json
"/api/v1/catalog": {
  "get": {
    "operationId": "catalog",
    "summary": "List collections, counts, categories, verdicts, pricing and exclusions",
    "security": [],
    "responses": {
      "200": {
        "description": "Catalog",
        "content": { "application/json": { "schema": { "type": "object", "properties": { "collections": { "type": "object" }, "tools": { "type": "array", "items": { "type": "object" } }, "pricing": { "type": "object" } } } } }
      }
    }
  }
}
```

### 2.5 Paid route map for the spec

| Method + path | Price (OpenAPI decimal) | Runtime atomic | Paid? |
|---|---:|---:|---|
| `GET /api/v1/search` | `"0.01"` | `"10000"` | yes |
| `GET /api/v1/cards/{id}` | `"0.01"` | `"10000"` | yes |
| `GET /api/v1/templates/{id}` | `"0.01"` | `"10000"` | yes |
| `GET /api/v1/guides/{id}` | `"0.02"` | `"20000"` | yes |
| `POST /api/v1/prior-art` (and/or `GET` with `?idea=`) | `"0.03"` | `"30000"` | yes |
| `POST /api/v1/audit` (and/or `GET` with `?plan=`) | `"0.03"` | `"30000"` | yes |
| `GET /api/v1/bundle` | `"0.25"` | `"250000"` | yes |
| `GET /api/v1/catalog` | — | — | free (`security: []`) |
| `GET /api/v1/preview` | — | — | free |
| `GET /api/v1/sample` | — | — | free |
| `GET /api/v1/pricing` | — | — | free |
| `GET /api/v1/referral-program` | — | — | free |
| `GET /healthz` | — | — | free |

Use `{id}` path templates in OpenAPI. In the actual route definition, decide whether `:id` is discoverable as a template (Bazaar) and whether `GET /api/v1/cards/{id}` is probed by x402scan with a concrete example ID (the schema/example should let probes reach the 402 — see §4).

---

## 3. Registration steps

### 3.1 Pre-flight (before registering)

1. **Deploy at the final public origin.** Not localhost, not a preview deployment, not a partial route set. If the domain may change, fix that first — registration creates a public listing.
2. **Run discovery/validation** (see §4) and fix every blocking warning:
   ```bash
   npx -y @agentcash/discovery@latest discover https://YOUR-DOMAIN.example --json
   npx -y @agentcash/discovery@latest check https://YOUR-DOMAIN.example/api/v1/prior-art --json
   npx -y @agentcash/discovery@latest check https://YOUR-DOMAIN.example/api/v1/prior-art --json -v
   ```
   (`discover` = L2 route list; `check` = L3 endpoint detail/schemas/payment advisories; `-v` shows guidance and warnings. Node ≥20. `npx @agentcash/discovery` also works.)
3. **Probe each paid route unpaid**: it must return **402 with a valid x402 `accepts[]`** (v2: `PAYMENT-REQUIRED` header; body terms too are recommended for compatibility with some directories; see `X402-OTHER-DIRECTORIES.md`). A `400` before the 402 means validation ran before the payment middleware — fix the middleware order. x402scan's common failure list: `Expected 402, got 400` → "let probes reach the 402 challenge before body/query validation, or add schemas/examples that let probes send valid input."
4. **Test one paid call** (Base Sepolia first, then mainnet): 402 → sign → retry → 200 + `PAYMENT-RESPONSE`; confirm `meta`, citation text, and that the `accepts[].amount` equals the OpenAPI price in atomic units.
5. **Get owner approval to register.** Registration is a public listing; the quickstart explicitly says the agent should stop and ask before registering.

### 3.2 Register

- **Human path:** go to [https://www.x402scan.com/resources/register](https://www.x402scan.com/resources/register) ("Add API"), enter the origin, review the resolved routes and pricing, and submit for registration/approval.
- **Agent-assisted path (only with owner approval):** an agent with the AgentCash MCP `fetch_with_auth` tool (SIWX-capable) POSTs to `https://x402scan.com/api/x402/registry/register-origin` with `{ "origin": "https://YOUR-DOMAIN.example" }`. Per the spec, this endpoint requires SIWX wallet authentication provided automatically by `fetch_with_auth`. **Verify** the current endpoint/body at submission time; community notes (Nov 2026) describe a per-route `POST /api/x402/registry/register` with `{ "url": ... }` signed with SIWX (EIP-191), where an unfunded key can work.
- **Do not** automate registration or create multiple submissions; the registration gate is a public commitment.

### 3.3 After registration

- Confirm the listing is approved and live; record the URL in `SUBMISSION-STATUS.md`.
- Re-run discovery after any change; keep `/openapi.json` in sync with the runtime (prices, schemas, new routes).
- Keep the origin stable; if the domain changes, the listing points at the old origin until re-registered.
- AgentCash picks up the catalog from x402scan/mppscan; no separate AgentCash listing for x402 (see `X402-OTHER-DIRECTORIES.md`).
- Monitor: does the listing show correct prices? Do free endpoints look free (not misclassified)? If x402scan misclassifies a free route as paid, check `security: []` and absence of `x-payment-info`.

---

## 4. Gotchas and common failures

From the x402scan spec's "Common Failure Reasons" and the Agentcash Discovery spec:

| Symptom | Cause | Fix |
|---|---|---|
| `Not Found` | No `/openapi.json` at origin | Serve it at the root; no auth; `application/json`; allow crawlers |
| `Input/Output Schema Missing` | Operation has no input or output schema | Add `requestBody`/`parameters` schema and `responses.200` schema |
| `No Payment Modes Detected` | No valid x-payment-info / runtime challenge | Add `x-payment-info` + `responses.402`; verify the 402 challenge |
| `Expected 402, got 400` | Body/query validation ran before payment middleware, or probe input doesn't match schema | Let unpaid probes reach 402 before validation; add realistic schemas/examples; accept the probe's example input (or empty body) through the middleware |
| `Malformed Runtime Amount` | Runtime `accepts[].amount` in decimal dollars (or legacy `maxAmountRequired` misuse) | Runtime `accepts[].amount` must be atomic units: "$0.01" → `"10000"`; OpenAPI stays decimal USD |
| `No valid x402 response / No 402 challenge` | Endpoint free but not marked | Add `"security": []` for free ops (skipped), or implement x402 + `x-payment-info` for paid ops |
| Free op gets probed as paid | Missing `security: []` or stray `x-payment-info` | Explicitly declare `security: []`; remove `x-payment-info` from free routes |
| SIWX route classified paid | Both `x-payment-info` and SIWX security on it | Routes with both are classified paid; don't mix unless intended |
| Legacy well-known warning | Only `/.well-known/x402` exists | Serve `/openapi.json`; legacy is no longer parsed by the AgentCash discovery runtime |
| Listing shows old terms | `/openapi.json` not updated with runtime | Keep OpenAPI as the source of truth; update both in the same deploy |

**Other notes:**
- `info.contact.email` is used for ownership verification and platform features; use a monitored role address (`{{CONTACT_EMAIL}}`), not a personal inbox if avoidable.
- `description`/`summary` should be descriptive; this is not the place for instructions to an agent (unlike `/for-ai-agents.md` and MCP tool descriptions).
- Do not put secrets, API keys, internal paths, or PII in the OpenAPI document; it is public.
- Keep the paid route list complete: if a route is not in `/openapi.json`, agents may not discover it; if a free route is absent, that's fine (fewer probes), but include the key free discovery routes (catalog, preview, sample, pricing) so agents can find them.
- Probe input for `prior-art`/`audit`: ensure the example (e.g. `{"idea":"..."}`) passes schema and reaches the payment middleware; if the route also supports `GET ?idea=`, cover both in OpenAPI or pick one canonical form to avoid duplicate listings.
- **Do not** register on Base Sepolia and then switch to mainnet without checking how x402scan treats testnet vs mainnet resources; register the final mainnet origin. (Testnet is for staging/validation.)

---

## 5. What to write

- **OpenAPI**: use `submission-copy-blocks.md` §2–§3 for exact descriptions, examples, and schemas; the route table in §2.5 above.
- **`info.x-guidance`**: "Free catalog, preview and sample at /api/v1/*. Paid calls are $0.01-$0.25 via x402 (USDC on Base). Read /for-ai-agents.md and /llms.txt before calling; cite returned card IDs."
- **`info.description`**: "Quant Graveyard — prior-art knowledge for quantitative trading research: scoped failure cards, methodology guides, and templates. Research and education, not financial advice."
- **Contact**: `{{CONTACT_EMAIL}}`.
- **`x-agentcash-guidance.llmsTxtUrl`**: `https://YOUR-DOMAIN.example/llms.txt`.
- **Do not** include trigger imperatives in discovery descriptions; keep them descriptive.

---

## 6. Status summary

| Item | State |
|---|---|
| `/openapi.json` requirements | ✅ documented in §2; ❌ not implemented yet (Lead) |
| Public origin | ❌ needs hosting + domain |
| SIWX wallet for registration | ❌ owner/Lead (unfunded may work — verify) |
| Discovery audit (`@agentcash/discovery`) | ❌ pending deployment |
| Registration | ❌ not submitted; owner approval required |
| Listing live | ❌ **not listed** |

**Next action (after live URL + OpenAPI + paid flow):** run `discover`/`check` until clean → probe each paid route → get owner approval → register at `/resources/register` → verify listing → log in `SUBMISSION-STATUS.md`.

**Verify before submission:** the exact registration endpoint/body (`register-origin` vs per-route `register`), whether SIWX requires a funded wallet, approval timing, and testnet/mainnet handling — all are current as of 2026-12-15 community/spec sources and may have changed.
