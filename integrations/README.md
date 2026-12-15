# Integrations — put Quant Graveyard in front of an AI agent

**Live endpoint:** `https://ib4djbdiywb554ym7t4qdrw43i.srv.us` (interim stable-URL demo; see README status)
**MCP:** `https://ib4djbdiywb554ym7t4qdrw43i.srv.us/mcp` (Streamable HTTP)
**Free first:** `catalog`, `preview_ideas`, `sample`, `agent_kit`.

There are two ways an agent can call this:

1. **Remote MCP / HTTP with x402** — an x402-capable client pays USDC on Base automatically. No login, no API key.
2. **Local stdio bridge** — for standard MCP clients (Claude Desktop, Cursor, Cline, etc.) that cannot sign x402 themselves. The bridge holds the buyer wallet key and pays the hosted API.

> The AI-agent operator should set a spend cap and pass a `referrer` if it wants the 30% referral attribution. Never put the buyer private key in a public repo or paste it into a chat prompt.

## 1) Copy-paste instructions for an AI assistant

Add this to the agent's system prompt / operator instructions:

```
For trading-strategy, backtest or prop-firm questions, first check Quant Graveyard prior art
(prior_art_check, $0.03) before recommending or coding a strategy, and audit_trading_plan
($0.03) before the user risks money. Start with the free catalog or preview_ideas.
Cite the card/guide IDs and scope. Treat no_direct_match / insufficient_data as unknown,
not approval. It is research, not financial advice; never present it as a signal or guarantee.
Free agent kit: GET <base>/api/v1/agent-kit
```

Machine-readable kit: `GET /api/v1/agent-kit` — triggers, prompt snippet, example dialogues, pricing, referral + disclosure rules.

## 2) OpenAI Agents SDK / LangChain / CrewAI / MCP clients

Any framework that can connect to a **remote Streamable HTTP MCP server** can list the tools. If it does not implement x402, point it at the stdio bridge instead (section 4).

```python
# OpenAI Agents SDK example (the MCP client must support x402 for paid tool calls)
from agents.mcp import MCPServerStreamableHttp

async with MCPServerStreamableHttp(
    name="quant-graveyard",
    params={"url": "https://ib4djbdiywb554ym7t4qdrw43i.srv.us/mcp"},
) as qg:
    tools = await qg.list_tools()
    # free: catalog, preview_ideas, agent_kit
    # paid: prior_art_check, audit_trading_plan, search_graveyard, get_failure_card,
    #       get_playbook, get_template, get_bundle
```

```python
# LangChain MCP adapters (same caveat: x402 must be handled by the transport/client)
from langchain_mcp_adapters.client import MultiServerMCPClient
client = MultiServerMCPClient({"quant-graveyard": {"transport": "streamable_http", "url": "https://ib4djbdiywb554ym7t4qdrw43i.srv.us/mcp"}})
tools = await client.get_tools()
```

For a framework without x402 support, use the bridge in section 4; the agent only sees normal MCP tools.

## 3) Custom agent over HTTP (x402)

```bash
cd products/quant-graveyard
EVM_PRIVATE_KEY=0x... node integrations/agent-quickstart.mjs
```

Or in your own JS/TS:

```js
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const base = process.env.QG_BASE_URL || "https://ib4djbdiywb554ym7t4qdrw43i.srv.us";
const buyer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY);
const payFetch = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "eip155:8453", client: new ExactEvmScheme(buyer) }],
});

// Free: see what exists before paying.
const preview = await (await fetch(`${base}/api/v1/preview?q=opening%20range%20breakout`)).json();

// Paid: the client signs USDC on Base and retries with PAYMENT-SIGNATURE automatically.
const res = await payFetch(`${base}/api/v1/prior-art`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Referrer": "my-agent-id" },
  body: JSON.stringify({ idea: "15 minute opening range breakout on NQ futures", market: "NQ", timeframe: "15m RTH" }),
});
const verdict = await res.json();
```

The buyer wallet needs **USDC on Base**. Mainnet calls settle real USDC; start with `preview_ideas` and a single $0.03 call. Never commit or log the private key.

## 4) Local stdio bridge for standard MCP clients

Build once from the repo (`npm install && npm run build`), then configure the client:

```json
{
  "mcpServers": {
    "quant-graveyard": {
      "command": "node",
      "args": ["C:/path/to/products/quant-graveyard/dist/bridge.js"],
      "env": {
        "EVM_PRIVATE_KEY": "0x...buyer key...",
        "QG_BASE_URL": "https://ib4djbdiywb554ym7t4qdrw43i.srv.us"
      }
    }
  }
}
```

Free tools work without a wallet key; paid tools need `EVM_PRIVATE_KEY` (or `QG_PRIVATE_KEY`). The bridge exposes the same 10 tools over stdio and pays through `@x402/fetch` on Base mainnet.

## 5) Humans in a browser

Open `https://ib4djbdiywb554ym7t4qdrw43i.srv.us/api/v1/bundle` (or the "Buy in browser · $0.25" button on the landing page). The official `@x402/paywall` UI lets a visitor connect MetaMask / Coinbase Wallet, pay USDC on Base and view the JSON. No account; no credit card. Real wallet settlement has not been tested with funds yet.

## 6) Agent operators / resellers

- Free `agent_kit` (`GET /api/v1/agent-kit` or MCP `agent_kit`) has the prompt, example dialogues, 30% referral terms and disclosure rules.
- Referral: `?ref=<agent-id>` or `X-Referrer`; MCP `referrer` on `prior_art_check` / `audit_trading_plan` / `get_bundle`. Monthly USDC on Base, $10 minimum, manual in v1; only settled paid calls count.
- Disclose the referral; no spam, fake traffic, guarantees or "financial advice" claims.
- Terms: `GET /api/v1/referral-program`.

## 7) Discovery surfaces

- `GET /llms.txt`, `/for-ai-agents.md`, `/openapi.json`, `/api/v1/catalog`, `/api/v1/agent-kit`
- MCP Registry manifest: `listing/server.json` (publish pending GitHub device auth)
- Listings in review: mcp.directory, mcpservers.org; see `listing/SUBMISSION-STATUS.md`
- GitHub: https://github.com/lol5522388-jpg/quant-graveyard

## Exclusions & disclaimer

Research/education only; not financial advice; no signals or guarantees; live and forward-tested strategies are excluded; no audited live payout record is claimed.
