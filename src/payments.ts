import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { declareDiscoveryExtension } from "@x402/extensions/bazaar";
import { paymentMiddleware } from "@x402/express";
import type { PaymentRequirements } from "@x402/core/types";
import type { AppConfig } from "./config.js";
import { PRICES, PRODUCT, priceString } from "./product.js";
import { doPreview, getCard, getGuide, getTemplate, loadKB } from "./kb.js";

type PaymentMiddlewareFn = ReturnType<typeof paymentMiddleware>;
type Routes = Parameters<typeof paymentMiddleware>[0];

export interface PaymentRuntime {
  enabled: boolean;
  server: x402ResourceServer | null;
  middleware: PaymentMiddlewareFn | null;
  getAccepts: (price: string) => PaymentRequirements[];
  payTo: string;
  network: string;
}

const SERVICE_NAME = "Quant Graveyard";
const TAGS = ["quant", "trading", "research", "prior-art", "trading-strategy", "risk-management", "ai-agents"];

function commonRoute(priceUsd: number, description: string, extra: Record<string, unknown>): any {
  const price = priceString(priceUsd);
  return {
    accepts: { scheme: "exact", price, network: (process.env.PAYMENT_NETWORK || "eip155:8453") as any, payTo: "" },
    description,
    mimeType: "application/json",
    serviceName: SERVICE_NAME,
    tags: TAGS,
    ...extra,
  };
}

function titleFromPath(p: string): string {
  const seg = decodeURIComponent(p.split("/").filter(Boolean).pop() || "");
  return seg.replace(/[^a-zA-Z0-9-_]/g, "").slice(0, 80);
}

export async function createPaymentRuntime(cfg: AppConfig): Promise<PaymentRuntime> {
  if (cfg.paymentMode === "free") {
    return {
      enabled: false,
      server: null,
      middleware: null,
      getAccepts: () => [],
      payTo: cfg.payTo,
      network: cfg.network,
    };
  }

  const facilitatorClient = new HTTPFacilitatorClient({
    url: cfg.facilitatorUrl,
    ...(cfg.facilitatorToken
      ? {
          createAuthHeaders: async () => {
            const h = { Authorization: `Bearer ${cfg.facilitatorToken}` };
            return { verify: h, settle: h, supported: h };
          },
        }
      : {}),
  });

  const network = cfg.network as `${string}:${string}`;
  const server = new x402ResourceServer(facilitatorClient).register(network, new ExactEvmScheme());
  await server.initialize();

  const acceptsCache = new Map<string, PaymentRequirements[]>();
  async function getAccepts(price: string): Promise<PaymentRequirements[]> {
    const hit = acceptsCache.get(price);
    if (hit) return hit;
    const arr = await server.buildPaymentRequirements({
      scheme: "exact",
      network,
      payTo: cfg.payTo,
      price,
      maxTimeoutSeconds: 300,
    });
    acceptsCache.set(price, arr);
    return arr;
  }
  // Pre-build all price tiers so MCP tool registration is synchronous afterward.
  for (const p of ["$0.01", "$0.02", "$0.03", "$0.25"]) await getAccepts(p);

  const base = cfg.publicBaseUrl;
  const paid = (priceUsd: number, description: string, discovery: Record<string, unknown>, unpaid?: (ctx: any) => any): any => {
    const route = commonRoute(priceUsd, description, {
      extensions: { ...declareDiscoveryExtension(discovery as any) },
      ...(unpaid ? { unpaidResponseBody: unpaid } : {}),
      resource: undefined,
    });
    (route as any).accepts = { scheme: "exact", price: priceString(priceUsd), network, payTo: cfg.payTo };
    return route;
  };

  const routes: Routes = {
    "GET /api/v1/search": paid(
      PRICES.search,
      "Search Quant Graveyard's failure atlas and playbooks: documented quant dead ends with evidence, failure mechanisms, lessons and next tests. Returns ranked full failure cards plus playbook summaries. $0.01 per call.",
      {
        method: "GET",
        input: { q: "opening range breakout", limit: 5 },
        inputSchema: {
          type: "object",
          properties: {
            q: { type: "string", description: "Search query, e.g. 'opening range breakout' or 'COT positioning'." },
            limit: { type: "integer", minimum: 1, maximum: 10, default: 5 },
            category: { type: "string", description: "Optional category filter." },
            verdict: { type: "string", description: "Optional failure verdict filter." },
          },
          required: ["q"],
        },
        output: {
          example: {
            query: "opening range breakout",
            count: 1,
            hits: [
              {
                id: "intraday-orb-pdh-1344",
                type: "failure",
                title: "Intraday 15m ORB / prior-day-high breakouts (1,344 variants)",
                verdict: "dead",
                one_liner: "Out-of-sample expectancy was negative across 1,344 variants.",
                evidence: [{ label: "OOS expectancy", value: "-0.0495R per trade" }],
              },
            ],
          },
        },
      },
      async (ctx: any) => {
        const q = String(ctx.adapter.getQueryParam("q") ?? "");
        const p = q ? doPreview(q, 3) : { results: [], hint: "Pass ?q=<query>." };
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.01",
            message: "Pay $0.01 USDC via x402 to receive full search results. Free preview below.",
            preview: p,
            how_to: "Retry with the x402 PAYMENT-SIGNATURE header (v2). x402-aware clients do this automatically.",
          },
        };
      },
    ),

    "GET /api/v1/cards/:id": paid(
      PRICES.card,
      "Get one full Quant Graveyard failure card by id: hypothesis, data scope, quantified evidence, cost model, why it failed, lessons, what to test instead, pitfalls and confidence. $0.01 per call.",
      {
        method: "GET",
        pathParams: { id: "intraday-orb-pdh-1344" },
        pathParamsSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
        output: {
          example: {
            id: "intraday-orb-pdh-1344",
            title: "Intraday 15m ORB / prior-day-high breakouts (1,344 variants)",
            verdict: "dead",
            evidence: [{ label: "OOS expectancy", value: "-0.0495R per trade" }],
            lessons: ["..."],
          },
        },
      },
      async (ctx: any) => {
        const id = titleFromPath(ctx.path || "");
        const { kb } = loadKB();
        const c = getCard(kb, id);
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.01",
            message: c
              ? `Pay $0.01 USDC via x402 to unlock the full card "${c.title}".`
              : "Pay $0.01 USDC via x402 to fetch the card; check /api/v1/catalog for valid ids.",
            preview: c
              ? { id: c.id, title: c.title, verdict: c.verdict, one_liner: c.one_liner, category: c.category }
              : null,
          },
        };
      },
    ),

    "GET /api/v1/guides/:id": paid(
      PRICES.guide,
      "Get one long-form Quant Graveyard playbook: look-ahead audit, validation protocol, cost and capacity, prop-firm math and rules, practitioner field guide, data sources, AI-agent failure modes, beginner roadmap, execution and operations, strategy taxonomy. $0.02 per call.",
      {
        method: "GET",
        pathParams: { id: "look-ahead-audit" },
        pathParamsSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
        output: { example: { id: "look-ahead-audit", title: "The Look-Ahead Audit", tldr: ["..."], content: "# ..." } },
      },
      async (ctx: any) => {
        const id = titleFromPath(ctx.path || "");
        const { kb } = loadKB();
        const g = getGuide(kb, id);
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.02",
            message: g
              ? `Pay $0.02 USDC via x402 to unlock the full playbook "${g.title}".`
              : "Pay $0.02 USDC via x402 to fetch the playbook; check /api/v1/catalog for valid ids.",
            preview: g ? { id: g.id, title: g.title, one_liner: g.one_liner, category: g.category } : null,
          },
        };
      },
    ),

    "GET /api/v1/templates/:id": paid(
      PRICES.template,
      "Get one reusable Quant Graveyard template: pre-registration, backtest audit checklist, AI-agent quant brief, failure card, strategy ledger, prop evaluation plan or data inventory. $0.01 per call.",
      {
        method: "GET",
        pathParams: { id: "pre-registration" },
        pathParamsSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
        output: { example: { id: "pre-registration", title: "Pre-registration template", content: "..." } },
      },
      async (ctx: any) => {
        const id = titleFromPath(ctx.path || "");
        const { kb } = loadKB();
        const t = getTemplate(kb, id);
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.01",
            message: t
              ? `Pay $0.01 USDC via x402 to unlock the template "${t.title}".`
              : "Pay $0.01 USDC via x402 to fetch the template; check /api/v1/catalog for valid ids.",
            preview: t ? { id: t.id, title: t.title, one_liner: t.one_liner, variables: t.variables } : null,
          },
        };
      },
    ),

    "POST /api/v1/prior-art": paid(
      PRICES.prior_art,
      "Prior-art check: given a trading idea (market/timeframe optional), return whether similar ideas were already tested, matching failure cards with evidence, likely failure mechanisms, what to test instead, a minimum next-experiment spec, quick risk audit and reading list. $0.03 per call.",
      {
        method: "POST",
        bodyType: "json",
        input: { idea: "15-minute opening range breakout on NQ futures", market: "NQ futures", timeframe: "15m RTH" },
        inputSchema: {
          type: "object",
          properties: {
            idea: { type: "string", description: "Natural-language trading idea." },
            market: { type: "string", description: "Optional market/instrument." },
            timeframe: { type: "string", description: "Optional timeframe/session." },
          },
          required: ["idea"],
        },
        output: {
          example: {
            verdict: "likely_already_tested_negative",
            summary: "Close prior art exists and was negative.",
            matches: [{ id: "intraday-orb-pdh-1344", title: "...", verdict: "dead", evidence: [{ label: "OOS expectancy", value: "-0.0495R" }] }],
            next_experiment: { pre_registration_template: "pre-registration" },
          },
        },
      },
      async (ctx: any) => {
        let body: any = {};
        try {
          body = ctx.adapter.getBody() || {};
        } catch {
          body = {};
        }
        const idea = String(body.idea || ctx.adapter.getQueryParam("idea") || "");
        const p = idea ? doPreview(idea, 3) : { results: [], hint: "POST JSON {idea, market?, timeframe?}." };
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.03",
            message: "Pay $0.03 USDC via x402 to receive the prior-art verdict, evidence, death reasons and next experiment.",
            preview: p,
          },
        };
      },
    ),

    "POST /api/v1/audit": paid(
      PRICES.audit,
      "Audit a trading or backtest plan for look-ahead, missing costs, small samples, overfitting, unrealistic fills, risk-of-ruin and prop-firm math. Returns risk score (0-100), severity-ranked findings, must-fix list, questions, edge math, matched prior art and reading. $0.03 per call.",
      {
        method: "POST",
        bodyType: "json",
        input: {
          plan: "Buy NQ at 9:35 when RSI < 30; exit at 3pm; no stop; 62% win rate, 1:2 R:R; 2019-2026; costs $2.60/RT; OOS 2023-2026; risk 0.5% per trade.",
        },
        inputSchema: {
          type: "object",
          properties: { plan: { type: "string", description: "Strategy, backtest or prop-firm plan text to audit." } },
          required: ["plan"],
        },
        output: {
          example: {
            verdict: "fix_before_risking_money",
            risk_score: 48,
            findings: [{ id: "missing_stop", severity: "high", title: "No exit / stop rule described" }],
            must_fix: ["Add a hard stop..."],
          },
        },
      },
      async (ctx: any) => {
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.03",
            message:
              "Pay $0.03 USDC via x402 to audit the plan. Send JSON {plan: \"...\"} (or ?plan=...). The audit returns a risk score, findings, must-fix list, questions, edge math and prior-art links.",
            example: { plan: "Your strategy/backtest plan in plain language..." },
          },
        };
      },
    ),

    "GET /api/v1/bundle": paid(
      PRICES.bundle,
      "Full Quant Graveyard bundle: every failure card, playbook and template in one JSON payload, plus metadata, license and attribution. $0.25 one-time for the full dataset.",
      {
        method: "GET",
        output: { example: { cards: [{ id: "intraday-orb-pdh-1344", title: "..." }], guides: [{ id: "look-ahead-audit" }] } },
      },
      async () => {
        return {
          contentType: "application/json",
          body: {
            payment_required: true,
            price: "$0.25",
            message: "Pay $0.25 USDC via x402 once to receive the full dataset (all cards, playbooks and templates).",
            contents: { cards: loadKB().kb.cards.length, guides: loadKB().kb.guides.length, templates: loadKB().kb.templates.length },
          },
        };
      },
    ),
  };

  const middleware = paymentMiddleware(routes, server);
  void PRODUCT;
  void base;

  return {
    enabled: true,
    server,
    middleware,
    getAccepts: (price: string) => acceptsCache.get(price) ?? [],
    payTo: cfg.payTo,
    network: cfg.network,
  };
}
