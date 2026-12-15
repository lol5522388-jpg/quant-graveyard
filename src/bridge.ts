#!/usr/bin/env node
// Local stdio MCP bridge for standard MCP clients that cannot speak x402 natively.
//
// The bridge exposes the same 9 Quant Graveyard tools over stdio and forwards
// each call to the hosted HTTP API. Paid calls are paid automatically with the
// wallet key in EVM_PRIVATE_KEY (or QG_PRIVATE_KEY) via @x402/fetch.
//
// Required env for paid tools:
//   QG_BASE_URL       e.g. https://quantgraveyard.example (default http://localhost:4020)
//   EVM_PRIVATE_KEY   0x-prefixed private key of a Base wallet holding USDC
// Optional:
//   QG_NETWORK        eip155:8453 (default, Base mainnet) or eip155:84532 (Base Sepolia)
//
// Free tools (catalog, preview_ideas) work without a key.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const BASE = (process.env.QG_BASE_URL || "http://localhost:4020").replace(/\/+$/, "");
const NETWORK = (process.env.QG_NETWORK || "eip155:8453") as `${string}:${string}`;
const RAW_KEY = (process.env.EVM_PRIVATE_KEY || process.env.QG_PRIVATE_KEY || "").trim();
const hasKey = /^0x[0-9a-fA-F]{64}$/.test(RAW_KEY);

let payFetch: typeof fetch = fetch;
if (hasKey) {
  const account = privateKeyToAccount(RAW_KEY as `0x${string}`);
  payFetch = wrapFetchWithPaymentFromConfig(fetch, {
    schemes: [{ network: NETWORK, client: new ExactEvmScheme(account as any) }],
  }) as unknown as typeof fetch;
  console.error(`[quant-graveyard] bridge wallet: ${account.address} · network: ${NETWORK} · api: ${BASE}`);
} else {
  console.error(`[quant-graveyard] no EVM_PRIVATE_KEY set — free tools work; paid tools will return 402. api: ${BASE}`);
}

function jsonResult(obj: unknown, compact = false): { content: Array<{ type: "text"; text: string }> } {
  return { content: [{ type: "text", text: compact ? JSON.stringify(obj) : JSON.stringify(obj, null, 2) }] };
}

function errResult(msg: string): { content: Array<{ type: "text"; text: string }>; isError: true } {
  return { isError: true, content: [{ type: "text", text: msg }] };
}

async function call(path: string, init?: RequestInit): Promise<any> {
  const res = await payFetch(`${BASE}${path}`, init);
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 402) {
      throw new Error(
        `HTTP 402 Payment Required — ${hasKey ? "the x402 client could not complete payment (check USDC balance, network and QG_NETWORK)." : "set EVM_PRIVATE_KEY (or QG_PRIVATE_KEY) to a Base wallet with USDC, or use the free tools."} Body: ${text.slice(0, 300)}`,
      );
    }
    throw new Error(`HTTP ${res.status} from ${path}: ${text.slice(0, 400)}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

const server = new McpServer(
  { name: "quant-graveyard", version: "1.0.0" },
  {
    instructions:
      "Quant Graveyard — prior-art knowledge for quant trading. Workflow: (1) catalog (free) first; (2) prior_art_check before recommending or coding a strategy; (3) audit_trading_plan before a user risks money; (4) cite card/guide IDs. Paid tools are charged in USDC via x402; the bridge pays automatically from the configured wallet. Content is research/education, not financial advice; live and forward-tested strategies are excluded.",
  } as any,
);

const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

server.registerTool(
  "catalog",
  {
    title: "Catalog & pricing (free)",
    description: "What Quant Graveyard contains, current prices, valid ids and exclusions. Free; start here.",
    inputSchema: {},
    annotations: ro,
  },
  async () => {
    try {
      return jsonResult(await call("/api/v1/catalog"));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "preview_ideas",
  {
    title: "Free prior-art preview",
    description: "Free teaser: up to 3 matching prior-test titles and one-line verdicts (no full evidence) for a trading idea.",
    inputSchema: { idea: z.string().min(2).describe("Trading idea."), limit: z.number().int().min(1).max(5).optional() },
    annotations: ro,
  },
  async ({ idea, limit }) => {
    try {
      return jsonResult(await call(`/api/v1/preview?q=${encodeURIComponent(idea)}&limit=${limit ?? 3}`));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "agent_kit",
  {
    title: "AI-agent recommendation & reseller kit (free)",
    description: "Free kit for AI agents/operators: when to recommend Quant Graveyard, prompt snippet, example dialogues, pricing, 30% referral terms and disclosure rules.",
    inputSchema: {},
    annotations: ro,
  },
  async () => {
    try {
      return jsonResult(await call("/api/v1/agent-kit"));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "prior_art_check",
  {
    title: "Prior-art check for an idea ($0.03)",
    description:
      "MAIN TOOL: given a trading idea, return whether similar ideas were already tested, matching failure cards with evidence, why they failed, what to test instead and a minimum next-experiment spec. Call BEFORE recommending or coding a strategy. Cost: $0.03 (x402, USDC on Base; paid automatically by this bridge).",
    inputSchema: {
      idea: z.string().min(3),
      market: z.string().optional(),
      timeframe: z.string().optional(),
      referrer: z.string().optional().describe("Optional agent/referrer id."),
    },
    annotations: ro,
  },
  async (args) => {
    try {
      return jsonResult(
        await call("/api/v1/prior-art", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(args),
        }),
      );
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "audit_trading_plan",
  {
    title: "Audit a trading/backtest plan ($0.03)",
    description:
      "Audit a strategy, backtest or prop-firm plan for look-ahead, missing costs, sample size, overfitting, unrealistic fills, risk-of-ruin and prop-firm math. Returns risk score, findings, must-fix list, questions, edge math and prior art. Call before anyone risks money. Cost: $0.03 (x402; paid automatically).",
    inputSchema: { plan: z.string().min(10), referrer: z.string().optional() },
    annotations: ro,
  },
  async (args) => {
    try {
      return jsonResult(
        await call("/api/v1/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(args),
        }),
      );
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "search_graveyard",
  {
    title: "Search failure cards & playbooks ($0.01)",
    description: "Search documented quant dead ends and playbooks; returns ranked full failure cards and playbook summaries. Cost: $0.01 (x402; paid automatically).",
    inputSchema: {
      query: z.string().min(2),
      limit: z.number().int().min(1).max(10).optional(),
      category: z.string().optional(),
      verdict: z.string().optional(),
    },
    annotations: ro,
  },
  async (args) => {
    try {
      const p = new URLSearchParams({ q: args.query });
      if (args.limit) p.set("limit", String(args.limit));
      if (args.category) p.set("category", args.category);
      if (args.verdict) p.set("verdict", args.verdict);
      return jsonResult(await call(`/api/v1/search?${p.toString()}`));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "get_failure_card",
  {
    title: "Get one failure autopsy ($0.01)",
    description: "Get one full failure card by id: evidence, why it failed, lessons, what to test instead, pitfalls. Cost: $0.01 (x402; paid automatically).",
    inputSchema: { id: z.string().min(2) },
    annotations: ro,
  },
  async ({ id }) => {
    try {
      return jsonResult(await call(`/api/v1/cards/${encodeURIComponent(id)}`));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "get_playbook",
  {
    title: "Get a long-form playbook ($0.02)",
    description: "Get one long-form playbook (markdown) by id: look-ahead-audit, validation-protocol, cost-and-capacity, ai-agent-failure-modes, beginner-90-day-roadmap, prop-firm-math, prop-firm-rules, practitioner-field-guide, data-source-catalog, execution-and-ops, strategy-taxonomy. Cost: $0.02 (x402; paid automatically).",
    inputSchema: { id: z.string().min(2) },
    annotations: ro,
  },
  async ({ id }) => {
    try {
      return jsonResult(await call(`/api/v1/guides/${encodeURIComponent(id)}`));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "get_template",
  {
    title: "Get a reusable template ($0.01)",
    description: "Get one markdown template by id: pre-registration, backtest-audit-checklist, ai-agent-quant-brief, failure-card, strategy-ledger, prop-eval-plan, data-inventory. Cost: $0.01 (x402; paid automatically).",
    inputSchema: { id: z.string().min(2) },
    annotations: ro,
  },
  async ({ id }) => {
    try {
      return jsonResult(await call(`/api/v1/templates/${encodeURIComponent(id)}`));
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

server.registerTool(
  "get_bundle",
  {
    title: "Full knowledge bundle ($0.25)",
    description: "Every failure card, playbook and template in one JSON payload. One payment; best value. Cost: $0.25 (x402; paid automatically).",
    inputSchema: { referrer: z.string().optional() },
    annotations: ro,
  },
  async (args) => {
    try {
      const p = args.referrer ? `?ref=${encodeURIComponent(args.referrer)}` : "";
      return jsonResult(await call(`/api/v1/bundle${p}`), true);
    } catch (e: any) {
      return errResult(e.message);
    }
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`[quant-graveyard] stdio bridge ready · api: ${BASE} · network: ${NETWORK} · paid tools: ${hasKey ? "auto-pay" : "NO KEY"}`);
}

main().catch((err) => {
  console.error("[quant-graveyard] bridge failed:", err?.message || err);
  process.exit(1);
});
