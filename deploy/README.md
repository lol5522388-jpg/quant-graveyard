# Deploying Quant Graveyard

This is the operational runbook. The product is **built and tested locally**; what remains is hosting + a receiving wallet + the private KB secret. Do not claim a deployment or listing is live until the verification steps below pass against the public URL.

## 0. What you need

| Item | Why | Notes |
|---|---|---|
| Public HTTPS origin | x402 resource URLs, OpenAPI, MCP, listing sites | Custom domain strongly preferred; localhost/tunnel/free-compute domains are rejected or down-ranked by some directories |
| `PAY_TO_ADDRESS` | Receive USDC on Base | EVM wallet (`0x` + 40 hex); test with a tiny payment first |
| `PAYMENT_NETWORK` | `eip155:8453` (Base mainnet) or `eip155:84532` (Base Sepolia) | Mainnet = real money; Sepolia = staging |
| `FACILITATOR_URL` | Verify + settle x402 payments | Default mainnet `https://facilitator.payai.network`; testnet `https://x402.org/facilitator` |
| Private KB | Serve the 30/11/7 dataset | `KB_JSON_B64` (base64 of `content/kb.json`) or mount `KB_PATH`; never commit it |
| `CONTACT_EMAIL` | Listings, OpenAPI contact, ownership | Recommended before submitting to directories |
| Buyer test wallet | First real settlement | USDC on Base; small amount; private key stays in env, never in repo |

Optional: Coinbase CDP account + API keys for the CDP Facilitator / Agentic Market Bazaar (see §5).

## 1. Build + local smoke

```bash
npm ci
npm run kb:compile     # private pack -> 30/11/7; public clone -> demo mode from the free sample
npm test               # 29 tests incl. x402 HTTP/MCP/bridge E2E with a mock facilitator
node scripts/validate-kb.mjs
node scripts/leak-scan.mjs
```

If you have the private pack, verify `content/kb.json` has 30 cards / 11 guides / 7 templates before building the image.

## 2. Docker

```bash
docker build -t quant-graveyard .
docker run --rm -p 4020:4020 --env-file .env quant-graveyard
curl -s http://127.0.0.1:4020/healthz
```

- The image copies `content/`; `.dockerignore` excludes the raw private sources (`content/cards|guides|templates|aliases.json`) but keeps `content/public-sample.json` and `content/kb.json` if present in the build context.
- To bake the private KB into the image, build from a directory that contains `content/kb.json`. To keep it out of the image, omit it and set `KB_JSON_B64` at runtime (or mount a secret file and set `KB_PATH`).
- The container runs as `node`, writes paid-event logs to `/app/data` (mount a volume if you want logs/referrals to survive restarts).

## 3. Render (Docker web service)

1. Push the repo to GitHub (the public repo contains code, docs, landing and the free sample; keep the private KB out).
2. In Render: **New → Blueprint** → select the repo. Render reads `deploy/render.yaml`.
3. Fill the `sync: false` env vars: `PAY_TO_ADDRESS`, `PUBLIC_BASE_URL`, `CONTACT_EMAIL`, `KB_JSON_B64` (or mount the KB another way).
4. Deploy. Then set `PUBLIC_BASE_URL` to the real `https://...` URL and redeploy (OpenAPI/llms/payment metadata use it).
5. Optional: attach a custom domain; update `PUBLIC_BASE_URL`; redeploy.
6. `plan: starter` avoids sleep; the free tier spins down and is a poor paid-API experience.

## 4. Fly.io

```bash
fly launch --no-deploy --copy-config --name quant-graveyard --region sin
fly secrets set PAY_TO_ADDRESS=0x... PUBLIC_BASE_URL=https://<app>.fly.dev CONTACT_EMAIL=you@example.com
# Private KB (pick one):
#   bash:      base64 -w0 content/kb.json | fly secrets set KB_JSON_B64=-
#   PowerShell: [Convert]::ToBase64String([IO.File]::ReadAllBytes("content/kb.json"))  # paste into `fly secrets set`
fly deploy
fly logs
curl -s https://<app>.fly.dev/healthz
```
`deploy/fly.toml` sets `min_machines_running = 1` and a `/healthz` check. A custom domain is still recommended for listings.

## 5. Facilitators and mainnet

- **PayAI** (`https://facilitator.payai.network`, default): no account/key; `/supported` advertises `exact` on Base mainnet + Sepolia and the `bazaar` extension. Good default for x402 payments and Bazaar-style discovery.
- **x402.org** (`https://x402.org/facilitator`): testnet only (Base Sepolia) — not for mainnet.
- **Coinbase CDP Facilitator**: required for Coinbase Agentic Market / CDP Bazaar indexing; uses JWT auth via CDP API keys. This build supports a simple Bearer token (`FACILITATOR_TOKEN`) but not CDP JWT signing. Options: (a) add a small CDP auth adapter (`@coinbase/cdp-sdk` or JWT headers) before using CDP; (b) list via the PayAI facilitator's Bazaar discovery if it indexes to the venues you want; (c) use a managed facilitator that exposes a compatible auth flow.
- **Testnet staging:** set `PAYMENT_NETWORK=eip155:84532`, `FACILITATOR_URL=https://x402.org/facilitator`, `PAY_TO_ADDRESS=0x<test wallet>`. Use a Base Sepolia USDC buyer wallet and a real x402 client (`@x402/fetch` or `@x402/mcp`). The mock facilitator (`scripts/mock-facilitator.mjs`) is only for offline tests — it does not verify or settle anything.

Runtime amounts are USDC atomic units (`$0.03` → `"30000"`); OpenAPI `x-payment-info.price.amount` is decimal USD (`"0.030000"`). Keep the facilitator consistent with `PAYMENT_NETWORK`.

## 6. Verification checklist (against the public URL)

```bash
export BASE=https://your-domain.example

# 1. Health + catalog + landing
curl -s $BASE/healthz
curl -s $BASE/api/v1/catalog | head -c 400
curl -sI $BASE/ | head -n 1

# 2. Free teaser and sample
curl -s "$BASE/api/v1/preview?q=opening%20range%20breakout"
curl -s $BASE/api/v1/sample | head -c 400

# 3. Unpaid paid route -> 402 with v2 challenge
curl -si "$BASE/api/v1/cards/intraday-orb-pdh-1344" | sed -n '1,12p'
# expect: HTTP/2 402, PAYMENT-REQUIRED header (base64 JSON), accepts[].amount = "10000" for $0.01

# 4. Pay with an x402 client and retry; verify 200 + PAYMENT-RESPONSE
#    (use @x402/fetch in a small script; see scripts/x402-smoke.mjs for the pattern)

# 5. MCP over Streamable HTTP (x402-aware client) and the stdio bridge
#    (see scripts/mcp-smoke.mjs and scripts/bridge-smoke.mjs; point QG_BASE_URL at $BASE)

# 6. OpenAPI discovery check (should report 13 resources and no warnings)
npx -y @agentcash/discovery@latest discover "$BASE" --json
npx -y @agentcash/discovery@latest check "$BASE/api/v1/prior-art" --json

# 7. MCP Registry (after GitHub login + public endpoint)
#    edit listing/server.json (real URL and version), then:
#    mcp-publisher login github
#    mcp-publisher publish
```

Also verify: `GET /llms.txt` and `/for-ai-agents.md` show the real HTTPS URLs (not `localhost`), `/openapi.json` `servers[0].url` matches `$BASE`, and `info.contact.email` is set if you configured `CONTACT_EMAIL`.

## 7. Listing order

Follow [`../listing/SUBMISSION-STATUS.md`](../listing/SUBMISSION-STATUS.md):

1. **Official MCP Registry** — remote-only `server.json`; needs public `/mcp` + GitHub auth. Glama auto-syncs from it.
2. **x402scan** — free; SIWX approval gate; validated by `@agentcash/discovery`; needs clean `/openapi.json`.
3. **Agentic Market / CDP Bazaar** — no form; first settled paid call per route + CDP facilitator + Bazaar metadata; may need the CDP adapter above.
4. **x402-list.com** — custom domain free; free-compute hosts $1; static/tunnel rejected.
5. **mcp.so** (free review; $69 optional), **nohumans** ($0.25), **true402 / Agent402**, awesome lists (after Glama badge), then launch posts in [`../growth/launch-posts.md`](../growth/launch-posts.md).

Do not submit until steps 1–6 pass. Do not claim a listing is live until you see the listing page.

## 8. Operations

- **Logs:** `DATA_DIR/paid-events.jsonl`; `GET /api/v1/stats` is public aggregate; set `ADMIN_TOKEN` and send `X-Admin-Token` to include `by_ref` and the last 100 events.
- **Referrals:** `?ref=` / `X-Referrer` / MCP `referrer`; payouts are manual in v1. Keep the log durable (volume/disk) if you run the 30% program.
- **Backups:** back up `content/kb.json` and the private content pack; paid logs are append-only JSONL.
- **Updates:** bump `version` in `src/product.ts`, re-run `npm test`, update `listing/server.json` version, redeploy. Keep prices in `src/product.ts` as the single source of truth.
- **Abuse:** the free endpoints are rate-limited per IP; put a WAF/reverse-proxy rate limit in front if needed. Never enable `PAYMENT_MODE=free` on a public host.
- **Security:** rotate the buyer wallet if the bridge key was exposed; the server only needs the receiving address. Do not paste secrets into `prior_art_check` / `audit_trading_plan`.

## 9. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Startup: `PAY_TO_ADDRESS ... must be a 0x-prefixed 40-hex EVM address` | Missing/invalid wallet in x402 mode | Set `PAY_TO_ADDRESS`; for local preview only, `PAYMENT_MODE=free` |
| 402 challenge has wrong host/resource URL | Proxy not trusted or `PUBLIC_BASE_URL` wrong | Set `TRUST_PROXY=1`, set `PUBLIC_BASE_URL` to the public HTTPS origin, redeploy |
| 402 challenge has wrong `amount` scale | You are comparing OpenAPI decimal USD with runtime atomic units | Runtime: `"10000"` = $0.01 USDC; OpenAPI: `"0.010000"` |
| Payment fails at verify/settle | Facilitator/network mismatch or buyer has no USDC/allowance | Match `PAYMENT_NETWORK` + `FACILITATOR_URL`; fund buyer; try a $0.01 call first |
| Discovery warning `L3_INPUT_SCHEMA_MISSING` | A paid op has no input schema | Add `parameters` / `requestBody` in `src/docs.ts` |
| Discovery warning `FAVICON_MISSING` | No favicon | Ensure `public/favicon.svg` is served; `/favicon.ico` should return 200 |
| MCP client sees payment error | Client does not speak x402 | Use an x402-aware MCP client, or the local stdio bridge with `EVM_PRIVATE_KEY` |
| `KB not found` / only 1 card | Full KB not injected | Set `KB_JSON_B64` or `KB_PATH`; do not deploy demo mode as the paid product |
| Landing shows `{{...}}` | Placeholders not resolved | `/` is rendered by the app; check `src/app.ts` root handler (not static) |
