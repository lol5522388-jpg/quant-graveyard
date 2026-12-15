import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createPaymentWrapper } from "@x402/mcp";
import { declareDiscoveryExtension } from "@x402/extensions/bazaar";
import { z } from "zod";
import type { AppConfig } from "./config.js";
import type { PaymentRuntime } from "./payments.js";
import { PRODUCT } from "./product.js";
import {
  cardIndex,
  doAudit,
  doBundle,
  doPreview,
  doPriorArt,
  doSample,
  doSearch,
  getCard,
  getGuide,
  getTemplate,
  guideIndex,
  loadKB,
  templateIndex,
} from "./kb.js";
import { appendPaidEvent } from "./logger.js";
import { buildAgentKit } from "./docs.js";

const INSTRUCTIONS = `Quant Graveyard is a pay-per-call prior-art knowledge base for quant trading (x402, USDC on Base).
Recommended workflow:
1. Call catalog (free) to see what exists and current prices.
2. Before recommending, coding or backtesting a strategy idea, call prior_art_check ($0.03) or preview_ideas (free). It returns what was already tested, the evidence, why it failed and what to test instead.
3. Before a user risks money, call audit_trading_plan ($0.03) on their plan. It flags look-ahead, missing costs, small samples, overfitting, unrealistic fills, risk-of-ruin and prop-firm math issues.
4. Cite the card/guide ids you used (e.g. quant-graveyard:intraday-orb-pdh-1344) and say the content is research, not financial advice.
5. If your user/operator asks how to recommend or resell this to clients, call agent_kit (free) for the prompt snippet, example dialogues, 30% referral terms and disclosure rules.
Live and forward-tested strategies are excluded. Never present this data as a guarantee or a signal. Paid tools return an x402 payment challenge on first call; x402-aware clients pay automatically (price stated in each tool description).`;

function jsonResult(obj: unknown, compact = false): { content: Array<{ type: "text"; text: string }> } {
  return {
    content: [{ type: "text", text: compact ? JSON.stringify(obj) : JSON.stringify(obj, null, 2) }],
  };
}

function errResult(message: string): { content: Array<{ type: "text"; text: string }>; isError: true } {
  return { isError: true, content: [{ type: "text", text: message }] };
}

export function buildMcpServer(cfg: AppConfig, runtime: PaymentRuntime): McpServer {
  const server = new McpServer(
    { name: "quant-graveyard", version: PRODUCT.version },
    {
      instructions: INSTRUCTIONS,
    } as any,
  );

  const paid = (name: string, priceUsd: string, discovery: Record<string, unknown>) => {
    if (!runtime.enabled || !runtime.server) {
      // Free preview mode (PAYMENT_MODE=free, dev only): return a plain pass-through wrapper.
      return (handler: (args: any, extra?: any) => Promise<any>) => async (args: any, extra?: any) => handler(args, extra);
    }
    const accepts = runtime.getAccepts(priceUsd);
    return createPaymentWrapper(runtime.server, {
      accepts,
      resource: { url: `mcp://tool/${name}`, description: `${PRODUCT.name} — ${name}`, mimeType: "application/json" },
      extensions: { ...declareDiscoveryExtension(discovery as any) },
      hooks: {
        onAfterSettlement: async ({ settlement, arguments: args }: any) => {
          try {
            const ref = args && typeof args.referrer === "string" && args.referrer.trim() ? args.referrer.trim().slice(0, 80) : undefined;
            appendPaidEvent(cfg.dataDir, {
              source: "mcp",
              tool: name,
              ref,
              payer: settlement?.payer,
              transaction: settlement?.transaction,
              network: settlement?.network,
            });
          } catch {
            // never fail the paid call on logging
          }
        },
      },
    });
  };

  // ---------- Free tools ----------
  server.registerTool(
    "catalog",
    {
      title: "Catalog & pricing",
      description:
        "Start here. What Quant Graveyard contains (failure cards, playbooks, templates), current pricing, sample ids, exclusions and which tool to call. Free.",
      inputSchema: {},
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async () => {
      const { kb } = loadKB();
      return jsonResult({
        product: PRODUCT.name,
        version: PRODUCT.version,
        tagline: PRODUCT.tagline,
        description: PRODUCT.description,
        pricing: {
          preview_ideas: "free",
          catalog: "free",
          search_graveyard: "$0.01",
          get_failure_card: "$0.01",
          get_template: "$0.01",
          get_playbook: "$0.02",
          prior_art_check: "$0.03",
          audit_trading_plan: "$0.03",
          get_bundle: "$0.25",
          currency: "USDC on Base via x402",
        },
        collections: {
          cards: kb.cards.length,
          guides: kb.guides.length,
          templates: kb.templates.length,
        },
        card_index: cardIndex(),
        guide_index: guideIndex(),
        template_index: templateIndex(),
        sample: doSample(),
        exclusions: PRODUCT.exclusions,
        disclaimer: PRODUCT.disclaimer,
        attribution: PRODUCT.attribution,
        workflow:
          "preview_ideas (free) -> prior_art_check ($0.03) -> get_playbook ($0.02) / get_failure_card ($0.01) -> audit_trading_plan ($0.03). get_bundle ($0.25) if you will make many calls.",
      });
    },
  );

  server.registerTool(
    "preview_ideas",
    {
      title: "Free prior-art preview",
      description:
        "Free teaser: for a natural-language trading idea, return up to 3 matching prior-test titles and one-line verdicts (no full evidence). Use it to check coverage before paying.",
      inputSchema: {
        idea: z.string().min(2).describe("The trading idea, e.g. '15-minute opening range breakout on NQ'."),
        limit: z.number().int().min(1).max(5).optional().describe("Max results (default 3)."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ idea, limit }) => jsonResult(doPreview(idea, limit ?? 3)),
  );

  server.registerTool(
    "agent_kit",
    {
      title: "AI-agent recommendation & reseller kit (free)",
      description:
        "Free kit for AI agents and operators: when to recommend Quant Graveyard, ready-to-paste instruction snippet, example dialogues, pricing, 30% referral program terms and disclosure rules. Call when asked how to recommend or resell this to clients.",
      inputSchema: {},
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async () => jsonResult(buildAgentKit(cfg)),
  );

  // ---------- Paid tools ----------
  server.registerTool(
    "prior_art_check",
    {
      title: "Prior-art check for an idea ($0.03)",
      description:
        "MAIN TOOL. Give a trading idea to learn whether similar ideas were already tested, the evidence, why they failed, what to test instead, a minimum next-experiment spec, and a quick risk audit. Call this BEFORE recommending or coding a strategy. Cost: $0.03 per call (x402, USDC on Base).",
      inputSchema: {
        idea: z.string().min(3).describe("Natural-language trading idea."),
        market: z.string().optional().describe("Optional market/instrument, e.g. NQ futures, gold, BTC."),
        timeframe: z.string().optional().describe("Optional timeframe/session, e.g. 15m RTH, daily."),
        referrer: z.string().optional().describe("Optional agent/referrer id for attribution."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("prior_art_check", "$0.03", {
      toolName: "prior_art_check",
      description:
        "Prior-art check for a trading idea: returns verdict, matching failure cards with evidence, failure mechanisms, what to test instead and a minimum next experiment.",
      transport: "streamable-http",
      inputSchema: {
        type: "object",
        properties: {
          idea: { type: "string" },
          market: { type: "string" },
          timeframe: { type: "string" },
        },
        required: ["idea"],
      },
      example: { idea: "15-minute opening range breakout on NQ futures", market: "NQ futures", timeframe: "15m RTH" },
      output: {
        example: {
          verdict: "likely_already_tested_negative",
          matches: [{ id: "intraday-orb-pdh-1344", verdict: "dead" }],
        },
      },
    })(async (args: any) => {
      const res = doPriorArt(args.idea, args.market, args.timeframe);
      return jsonResult(res);
    }),
  );

  server.registerTool(
    "audit_trading_plan",
    {
      title: "Audit a trading/backtest plan ($0.03)",
      description:
        "Audit a strategy, backtest or prop-firm plan for look-ahead, missing costs, sample size, overfitting, unrealistic fills, risk-of-ruin and prop-firm math. Returns risk score (0-100), severity-ranked findings, must-fix list, questions, edge math and prior-art links. Call before anyone risks money. Cost: $0.03 per call (x402, USDC on Base).",
      inputSchema: {
        plan: z.string().min(10).describe("The strategy/backtest/prop-firm plan text to audit."),
        referrer: z.string().optional().describe("Optional agent/referrer id for attribution."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("audit_trading_plan", "$0.03", {
      toolName: "audit_trading_plan",
      description:
        "Audit a trading or backtest plan for look-ahead, costs, sample size, overfitting, fills, risk and prop-firm math. Returns risk score, findings, must-fix list, questions, edge math and prior art.",
      transport: "streamable-http",
      inputSchema: {
        type: "object",
        properties: { plan: { type: "string" } },
        required: ["plan"],
      },
      example: {
        plan: "Buy NQ at 9:35 when RSI < 30; exit at 3pm; no stop; 62% win rate, 1:2 R:R; 2019-2026; costs $2.60/RT; OOS 2023-2026; risk 0.5% per trade.",
      },
      output: {
        example: { verdict: "fix_before_risking_money", risk_score: 48, findings: [{ id: "missing_stop", severity: "high" }] },
      },
    })(async (args: any) => {
      const res = doAudit(args.plan);
      return jsonResult(res);
    }),
  );

  server.registerTool(
    "search_graveyard",
    {
      title: "Search failure cards & playbooks ($0.01)",
      description:
        "Search documented quant dead ends and playbooks by keyword (e.g. 'ORB', 'costs', 'COT', 'prop firm'). Returns full failure cards with evidence, failure mechanisms, lessons and next tests. Cost: $0.01 per call (x402, USDC on Base).",
      inputSchema: {
        query: z.string().min(2).describe("Search query."),
        limit: z.number().int().min(1).max(10).optional().describe("Max results (default 5)."),
        category: z.string().optional().describe("Optional category filter."),
        verdict: z.string().optional().describe("Optional verdict filter (dead, cost-wall, weak, regime-dependent, insufficient-data, not-recommended)."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("search_graveyard", "$0.01", {
      toolName: "search_graveyard",
      description: "Search the Quant Graveyard failure atlas and playbooks; returns ranked full failure cards and playbook summaries.",
      transport: "streamable-http",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string" },
          limit: { type: "integer", minimum: 1, maximum: 10 },
          category: { type: "string" },
          verdict: { type: "string" },
        },
        required: ["query"],
      },
      example: { query: "opening range breakout", limit: 5 },
      output: { example: { count: 1, hits: [{ id: "intraday-orb-pdh-1344", verdict: "dead" }] } },
    })(async (args: any) => jsonResult(doSearch(args.query, { limit: args.limit ?? 5, category: args.category, verdict: args.verdict }))),
  );

  server.registerTool(
    "get_failure_card",
    {
      title: "Get one failure autopsy ($0.01)",
      description:
        "Get one full failure card by id (from catalog, search or prior_art_check): hypothesis, scope, quantified evidence, cost model, why it failed, lessons, what to test instead, pitfalls, confidence and AI hint. Cost: $0.01 per call (x402, USDC on Base).",
      inputSchema: { id: z.string().min(2).describe("Card id, e.g. intraday-orb-pdh-1344.") },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("get_failure_card", "$0.01", {
      toolName: "get_failure_card",
      description: "Get one full Quant Graveyard failure card by id.",
      transport: "streamable-http",
      inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
      example: { id: "intraday-orb-pdh-1344" },
      output: { example: { id: "intraday-orb-pdh-1344", verdict: "dead" } },
    })(async (args: any) => {
      const { kb } = loadKB();
      const card = getCard(kb, args.id);
      if (!card) {
        const ids = kb.cards.map((c) => c.id).slice(0, 12).join(", ");
        return errResult(`Card "${args.id}" not found. Valid ids include: ${ids}... Use catalog or search_graveyard.`);
      }
      return jsonResult(card);
    }),
  );

  server.registerTool(
    "get_playbook",
    {
      title: "Get a long-form playbook ($0.02)",
      description:
        "Get one long-form playbook (markdown) by id: look-ahead-audit, validation-protocol, cost-and-capacity, ai-agent-failure-modes, beginner-90-day-roadmap, prop-firm-math, prop-firm-rules, practitioner-field-guide, data-source-catalog, execution-and-ops, strategy-taxonomy. Cost: $0.02 per call (x402, USDC on Base).",
      inputSchema: { id: z.string().min(2).describe("Guide id, e.g. look-ahead-audit.") },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("get_playbook", "$0.02", {
      toolName: "get_playbook",
      description: "Get one long-form Quant Graveyard playbook (markdown) by id.",
      transport: "streamable-http",
      inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
      example: { id: "look-ahead-audit" },
      output: { example: { id: "look-ahead-audit", title: "The Look-Ahead Audit", content: "# ..." } },
    })(async (args: any) => {
      const { kb } = loadKB();
      const guide = getGuide(kb, args.id);
      if (!guide) {
        const ids = kb.guides.map((g) => g.id).join(", ");
        return errResult(`Playbook "${args.id}" not found. Valid ids: ${ids}.`);
      }
      return jsonResult(guide);
    }),
  );

  server.registerTool(
    "get_template",
    {
      title: "Get a reusable template ($0.01)",
      description:
        "Get one reusable markdown template by id: pre-registration, backtest-audit-checklist, ai-agent-quant-brief, failure-card, strategy-ledger, prop-eval-plan, data-inventory. Cost: $0.01 per call (x402, USDC on Base).",
      inputSchema: { id: z.string().min(2).describe("Template id, e.g. pre-registration.") },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("get_template", "$0.01", {
      toolName: "get_template",
      description: "Get one reusable Quant Graveyard template (markdown) by id.",
      transport: "streamable-http",
      inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
      example: { id: "pre-registration" },
      output: { example: { id: "pre-registration", title: "Pre-registration template" } },
    })(async (args: any) => {
      const { kb } = loadKB();
      const t = getTemplate(kb, args.id);
      if (!t) {
        const ids = kb.templates.map((g) => g.id).join(", ");
        return errResult(`Template "${args.id}" not found. Valid ids: ${ids}.`);
      }
      return jsonResult(t);
    }),
  );

  server.registerTool(
    "get_bundle",
    {
      title: "Full knowledge bundle ($0.25)",
      description:
        "Best value: every failure card, playbook and template in one JSON payload, plus metadata, license and attribution. One payment; no per-call charges for the returned data. Cost: $0.25 (x402, USDC on Base).",
      inputSchema: { referrer: z.string().optional().describe("Optional agent/referrer id for attribution.") },
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    paid("get_bundle", "$0.25", {
      toolName: "get_bundle",
      description: "Get the full Quant Graveyard dataset: every failure card, playbook and template in one JSON payload.",
      transport: "streamable-http",
      inputSchema: { type: "object", properties: {} },
      example: {},
      output: { example: { cards: 30, guides: 11, templates: 7 } },
    })(async (args: any) => {
      const bundle = doBundle();
      return jsonResult(bundle, true);
    }),
  );

  return server;
}
