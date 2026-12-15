import express, { type Express, type Request, type Response, type NextFunction } from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { AppConfig } from "./config.js";
import { NETWORKS } from "./config.js";
import type { PaymentRuntime } from "./payments.js";
import { PRODUCT, TOOLS } from "./product.js";
import {
  PRODUCT_ROOT,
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
import { buildMcpServer } from "./mcp.js";
import {
  buildAgentKit,
  buildForAiAgents,
  buildLlmsTxt,
  buildOpenApi,
  buildReferralProgram,
  pricingCatalog,
} from "./docs.js";
import { appendPaidEvent, createRateLimiter, readPaidEvents } from "./logger.js";

function decodePaymentResponse(res: Response): Record<string, any> | null {
  const raw = res.getHeader("PAYMENT-RESPONSE") ?? res.getHeader("X-PAYMENT-RESPONSE");
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(String(raw), "base64").toString("utf8"));
  } catch {
    return null;
  }
}

function paidRouteInfo(p: string): { tool: string; price: string } | null {
  if (p === "/api/v1/search") return { tool: "search_graveyard", price: "0.01" };
  if (p.startsWith("/api/v1/cards/")) return { tool: "get_failure_card", price: "0.01" };
  if (p.startsWith("/api/v1/guides/")) return { tool: "get_playbook", price: "0.02" };
  if (p.startsWith("/api/v1/templates/")) return { tool: "get_template", price: "0.01" };
  if (p === "/api/v1/prior-art") return { tool: "prior_art_check", price: "0.03" };
  if (p === "/api/v1/audit") return { tool: "audit_trading_plan", price: "0.03" };
  if (p === "/api/v1/bundle") return { tool: "get_bundle", price: "0.25" };
  return null;
}

export function createApp(cfg: AppConfig, runtime: PaymentRuntime): Express {
  const app = express();
  app.disable("x-powered-by");
  if (cfg.trustProxy) app.set("trust proxy", 1);
  // Some TLS-terminating tunnels (e.g. srv.us) forward plain HTTP without
  // X-Forwarded-Proto. When the public URL is HTTPS and the Host matches it,
  // force the protocol so x402 resource URLs and links are https://.
  app.use((req, _res, next) => {
    if (cfg.publicBaseUrl.startsWith("https://") && !req.header("x-forwarded-proto")) {
      const pubHost = cfg.publicBaseUrl.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      if (String(req.header("host") || "").toLowerCase() === pubHost.toLowerCase()) {
        req.headers["x-forwarded-proto"] = "https";
      }
    }
    next();
  });

  const limiter = createRateLimiter(cfg.freeRatePerMinute);
  const mcpLimiter = createRateLimiter(Number(process.env.MCP_SESSIONS_PER_MINUTE || 60));
  const MAX_MCP_SESSIONS = Number(process.env.MAX_MCP_SESSIONS || 500);
  const publicDir = path.join(PRODUCT_ROOT, "public");

  // ---------- shared middleware ----------
  app.use((req, res, next) => {
    const rid = crypto.randomUUID();
    (res.locals as any).requestId = rid;
    res.setHeader("X-QG-Request-Id", rid);
    res.setHeader("X-QG-Product", PRODUCT.id);
    res.setHeader("X-QG-Version", PRODUCT.version);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https:; font-src 'self'; frame-ancestors 'none'; base-uri 'self'",
    );
    if (req.secure || String(req.header("x-forwarded-proto") || "").split(",")[0].trim() === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  // CORS (public read/pay API; x402 headers exposed for browser clients)
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, PAYMENT-SIGNATURE, X-PAYMENT, X-Referrer, Mcp-Session-Id, MCP-Protocol-Version, Accept, Last-Event-ID",
    );
    res.setHeader(
      "Access-Control-Expose-Headers",
      "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE, EXTENSION-RESPONSES, Mcp-Session-Id, X-QG-Request-Id, X-QG-Version, Retry-After",
    );
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: "512kb" }));

  // Free-endpoint rate limit (paid routes are not limited here)
  const limitedPaths = ["/api/v1/catalog", "/api/v1/preview", "/api/v1/sample", "/api/v1/pricing", "/api/v1/stats", "/api/v1/agent-kit"];
  app.use(limitedPaths, (req, res, next) => {
    const r = limiter(req.ip || "unknown");
    res.setHeader("X-RateLimit-Limit", String(cfg.freeRatePerMinute));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, r.remaining)));
    if (!r.ok) {
      res.setHeader("Retry-After", String(r.retryAfterSec));
      res.status(429).json({ error: "rate_limited", retry_after_seconds: r.retryAfterSec, hint: "Free endpoints are rate-limited per IP; paid calls are not." });
      return;
    }
    next();
  });

  // ---------- free routes ----------
  app.get("/healthz", (_req, res) => {
    const { kb } = loadKB();
    res.json({
      status: "ok",
      product: PRODUCT.id,
      version: PRODUCT.version,
      payment_mode: cfg.paymentMode,
      network: cfg.network,
      network_name: NETWORKS[cfg.network] ?? cfg.network,
      cards: kb.cards.length,
      guides: kb.guides.length,
      templates: kb.templates.length,
      time: new Date().toISOString(),
    });
  });

  const buildCatalog = () => {
    const { kb } = loadKB();
    return {
      product: PRODUCT.name,
      id: PRODUCT.id,
      version: PRODUCT.version,
      tagline: PRODUCT.tagline,
      description: PRODUCT.description,
      generated: kb.meta.generated,
      collections: {
        cards: kb.cards.length,
        guides: kb.guides.length,
        templates: kb.templates.length,
        categories: kb.meta.collections?.categories ?? {},
      },
      pricing: pricingCatalog(cfg),
      tools: TOOLS,
      card_index: cardIndex(),
      guide_index: guideIndex(),
      template_index: templateIndex(),
      sample_ids: kb.meta.sample_ids,
      exclusions: PRODUCT.exclusions,
      disclaimer: PRODUCT.disclaimer,
      attribution: PRODUCT.attribution,
      license: { code: PRODUCT.license_code, content: PRODUCT.license_content },
      links: {
        landing: "/",
        llms_txt: "/llms.txt",
        for_ai_agents: "/for-ai-agents.md",
        openapi: "/openapi.json",
        sample: "/api/v1/sample",
        preview: "/api/v1/preview?q=opening%20range%20breakout",
        referral_program: "/api/v1/referral-program",
        agent_kit: "/api/v1/agent-kit",
        repo: PRODUCT.repo,
      },
      how_to_buy: {
        x402: "Unpaid requests return HTTP 402 with PAYMENT-REQUIRED; pay USDC on Base and retry with PAYMENT-SIGNATURE (v2). x402-aware clients do this automatically.",
        mcp: "Connect to /mcp (Streamable HTTP). Free tools: catalog, preview_ideas. Paid tools: prior_art_check, audit_trading_plan, search_graveyard, get_failure_card, get_playbook, get_template, get_bundle.",
        recommended_first_call: "POST /api/v1/prior-art ($0.03) or GET /api/v1/preview?q=... (free)",
      },
    };
  };

  app.get("/api/v1/catalog", (_req, res) => {
    res.json(buildCatalog());
  });

  app.get("/api/v1/preview", (req, res) => {
    const q = String(req.query.q ?? "").slice(0, 500);
    if (!q.trim()) {
      res.status(400).json({ error: "missing_q", hint: "Pass ?q=<trading idea or keyword>. Example: /api/v1/preview?q=opening%20range%20breakout" });
      return;
    }
    const limit = Math.max(1, Math.min(Number(req.query.limit ?? 3) || 3, 5));
    const { kb } = loadKB();
    void kb;
    // Free preview uses the same engine but returns titles/one-liners only.
    res.json(doPreview(q, limit));
  });

  app.get("/api/v1/sample", (_req, res) => {
    res.json(doSample());
  });

  app.get("/api/v1/pricing", (_req, res) => {
    res.json(pricingCatalog(cfg));
  });

  app.get("/api/v1/referral-program", (_req, res) => {
    res.json(buildReferralProgram());
  });

  app.get("/api/v1/agent-kit", (_req, res) => {
    res.json(buildAgentKit(cfg));
  });

  // Machine-readable discovery manifest for x402 registries (true402 etc.).
  app.get("/.well-known/x402-service.json", (_req, res) => {
    res.json({
      x402: "1.0",
      name: "quant-graveyard",
      // x402 registries cap this at 256 chars (true402 rejected the long PRODUCT.description).
      description:
        "Prior-art knowledge API for AI quant agents: 30 scoped failure cards, 11 playbooks, 7 templates; prior_art_check and audit_trading_plan; free catalog/preview; x402 on Base.",
      capabilities: ["data", "research", "quant", "prior-art", "trading-education"],
      pricing: { currency: "USDC", base: "0.01", unit: "request" },
      payment: { address: cfg.payTo, chain: "base", facilitator: cfg.facilitatorUrl },
      endpoint: `${cfg.publicBaseUrl}/api/v1/prior-art`,
      mcp: `${cfg.publicBaseUrl}/mcp`,
      openapi: `${cfg.publicBaseUrl}/openapi.json`,
      docs: `${cfg.publicBaseUrl}/for-ai-agents.md`,
    });
  });

  app.get("/api/v1/stats", (req, res) => {
    const events = readPaidEvents(cfg.dataDir);
    const byTool: Record<string, number> = {};
    for (const e of events) byTool[e.tool || e.path || "unknown"] = (byTool[e.tool || e.path || "unknown"] || 0) + 1;
    const isAdmin = !!cfg.adminToken && req.header("x-admin-token") === cfg.adminToken;
    const out: Record<string, unknown> = {
      total_paid_events: events.length,
      by_tool: byTool,
      last_event_at: events.length ? events[events.length - 1].ts : null,
      note: "Aggregate public stats. Payer addresses and referrer ids are never published.",
    };
    if (isAdmin) {
      const byRef: Record<string, number> = {};
      for (const e of events) if (e.ref) byRef[e.ref] = (byRef[e.ref] || 0) + 1;
      out.by_ref = byRef;
      out.events = events.slice(-100);
    }
    res.json(out);
  });

  app.get("/llms.txt", (_req, res) => {
    res.type("text/plain; charset=utf-8").send(buildLlmsTxt(cfg));
  });
  app.get("/for-ai-agents.md", (_req, res) => {
    res.type("text/markdown; charset=utf-8").send(buildForAiAgents(cfg));
  });
  app.get("/openapi.json", (_req, res) => {
    res.json(buildOpenApi(cfg));
  });
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain; charset=utf-8").send(`User-agent: *\nAllow: /\nSitemap: ${cfg.publicBaseUrl}/sitemap.xml\n`);
  });
  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml; charset=utf-8").send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${cfg.publicBaseUrl}/</loc></url></urlset>\n`,
    );
  });
  const faviconPath = path.join(publicDir, "favicon.svg");
  app.get("/favicon.ico", (_req, res) => {
    if (fs.existsSync(faviconPath)) {
      res.type("image/svg+xml").sendFile(faviconPath);
    } else {
      res.status(204).end();
    }
  });
  app.get("/icon.svg", (_req, res) => {
    if (fs.existsSync(faviconPath)) res.type("image/svg+xml").sendFile(faviconPath);
    else res.status(204).end();
  });

  // ---------- MCP transports ----------
  // Streamable HTTP at /mcp (stateful sessions), plus legacy SSE at /sse + /messages.
  interface StreamSession {
    transport: StreamableHTTPServerTransport;
    server: McpServer;
    lastSeen: number;
  }
  const streamSessions = new Map<string, StreamSession>();
  const sseSessions = new Map<string, { transport: SSEServerTransport; server: McpServer; lastSeen: number }>();

  const newStreamSession = async (req: Request, res: Response) => {
    if (streamSessions.size >= MAX_MCP_SESSIONS) {
      const cutoff = Date.now() - 15 * 60 * 1000;
      for (const [id, s] of streamSessions) if (s.lastSeen < cutoff) streamSessions.delete(id);
      if (streamSessions.size >= MAX_MCP_SESSIONS) {
        res.status(503).json({ jsonrpc: "2.0", error: { code: -32000, message: "Too many active MCP sessions; try again shortly." }, id: null });
        return;
      }
    }
    const server = buildMcpServer(cfg, runtime);
    let transport!: StreamableHTTPServerTransport;
    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => crypto.randomUUID(),
      onsessioninitialized: (id: string) => {
        streamSessions.set(id, { transport, server, lastSeen: Date.now() });
      },
      enableJsonResponse: false,
    });
    transport.onclose = () => {
      const id = transport.sessionId;
      if (id) streamSessions.delete(id);
    };
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  };

  app.post("/mcp", async (req, res) => {
    try {
      const sid = String(req.header("mcp-session-id") || "");
      if (sid) {
        const s = streamSessions.get(sid);
        if (!s) {
          res.status(404).json({ jsonrpc: "2.0", error: { code: -32001, message: "Session not found or expired. Re-initialize." }, id: null });
          return;
        }
        s.lastSeen = Date.now();
        await s.transport.handleRequest(req, res, req.body);
        return;
      }
      const r = mcpLimiter("mcp:" + (req.ip || "unknown"));
      if (!r.ok) {
        res.setHeader("Retry-After", String(r.retryAfterSec));
        res.status(429).json({ jsonrpc: "2.0", error: { code: -32000, message: "Rate limited: too many new MCP sessions. Retry later." }, id: null });
        return;
      }
      await newStreamSession(req, res);
    } catch (err) {
      console.error("[mcp] POST error:", (err as Error).message);
      if (!res.headersSent) {
        res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null });
      }
    }
  });

  app.get("/mcp", async (req, res) => {
    try {
      const sid = String(req.header("mcp-session-id") || "");
      const s = sid ? streamSessions.get(sid) : undefined;
      if (!s) {
        if (sid) {
          res.status(404).json({ jsonrpc: "2.0", error: { code: -32001, message: "Session not found or expired. Re-initialize." }, id: null });
        } else {
          res.status(400).json({ jsonrpc: "2.0", error: { code: -32000, message: "Bad Request: Mcp-Session-Id header required for GET." }, id: null });
        }
        return;
      }
      s.lastSeen = Date.now();
      await s.transport.handleRequest(req, res);
    } catch (err) {
      console.error("[mcp] GET error:", (err as Error).message);
      if (!res.headersSent) res.status(500).end();
    }
  });

  app.delete("/mcp", async (req, res) => {
    try {
      const sid = String(req.header("mcp-session-id") || "");
      const s = sid ? streamSessions.get(sid) : undefined;
      if (!s) {
        res.status(404).json({ jsonrpc: "2.0", error: { code: -32001, message: "Session not found" }, id: null });
        return;
      }
      await s.transport.handleRequest(req, res);
      streamSessions.delete(sid);
    } catch (err) {
      console.error("[mcp] DELETE error:", (err as Error).message);
      if (!res.headersSent) res.status(500).end();
    }
  });

  app.get("/sse", async (_req, res) => {
    try {
      const r = mcpLimiter("sse:" + ((_req as any).ip || "unknown"));
      if (!r.ok) {
        res.setHeader("Retry-After", String(r.retryAfterSec));
        res.status(429).json({ error: "rate_limited", hint: "Too many new SSE sessions; retry later." });
        return;
      }
      const transport = new SSEServerTransport("/messages", res);
      const server = buildMcpServer(cfg, runtime);
      const sid = transport.sessionId;
      sseSessions.set(sid, { transport, server, lastSeen: Date.now() });
      res.on("close", () => {
        sseSessions.delete(sid);
      });
      await server.connect(transport);
    } catch (err) {
      console.error("[sse] error:", (err as Error).message);
      if (!res.headersSent) res.status(500).end();
    }
  });

  app.post("/messages", async (req, res) => {
    try {
      const sid = String(req.query.sessionId || "");
      const entry = sid ? sseSessions.get(sid) : undefined;
      if (!entry) {
        res.status(400).json({ error: "unknown_session", hint: "Use the sessionId query parameter from the /sse endpoint." });
        return;
      }
      entry.lastSeen = Date.now();
      await entry.transport.handlePostMessage(req, res, req.body);
    } catch (err) {
      console.error("[sse] post error:", (err as Error).message);
      if (!res.headersSent) res.status(500).end();
    }
  });

  // Prune idle MCP sessions every 10 minutes.
  const pruneTimer = setInterval(() => {
    const cutoff = Date.now() - 60 * 60 * 1000;
    for (const [id, s] of streamSessions) if (s.lastSeen < cutoff) streamSessions.delete(id);
    for (const [id, s] of sseSessions) if (s.lastSeen < cutoff) sseSessions.delete(id);
  }, 10 * 60 * 1000);
  pruneTimer.unref?.();

  // ---------- x402 payment middleware for paid HTTP routes ----------
  // Unpaid teasers on paid routes (402 bodies) share the free-endpoint budget,
  // so the free preview cannot be farmed by hitting paid routes without paying.
  app.use(["/api/v1/search", "/api/v1/prior-art"], (req, res, next) => {
    if (req.header("payment-signature") || req.header("x-payment")) {
      next();
      return;
    }
    // Intentionally the same bucket as preview/catalog/sample so the free
    // teaser on paid routes cannot be used to farm extra preview calls.
    const r = limiter(req.ip || "unknown");
    if (!r.ok) {
      res.setHeader("Retry-After", String(r.retryAfterSec));
      res.status(429).json({ error: "rate_limited", retry_after_seconds: r.retryAfterSec, hint: "Free preview/teaser rate limit reached; paid calls are not limited." });
      return;
    }
    next();
  });

  if (runtime.enabled && runtime.middleware) {
    app.use(runtime.middleware as any);
  }

  // Paid-event logging (after middleware, before handlers)
  app.use(["/api/v1/search", "/api/v1/cards", "/api/v1/guides", "/api/v1/templates", "/api/v1/prior-art", "/api/v1/audit", "/api/v1/bundle"], (req, res, next) => {
    res.on("finish", () => {
      try {
        if (res.statusCode !== 200) return;
        const info = paidRouteInfo(req.path);
        if (!info) return;
        const pay = decodePaymentResponse(res);
        if (!pay) return; // free preview mode or no settlement
        const ref =
          String(req.header("x-referrer") || (req.query as any).ref || (req.body && (req.body as any).referrer) || "").trim().slice(0, 80) || undefined;
        appendPaidEvent(cfg.dataDir, {
          source: "http",
          tool: info.tool,
          path: req.path,
          ref,
          payer: pay.payer,
          transaction: pay.transaction,
          network: pay.network,
          price: info.price,
        });
      } catch {
        /* never break the response on logging */
      }
    });
    next();
  });

  // ---------- paid handlers ----------
  const wrapPaid = (handler: (req: Request, res: Response) => void | Promise<void>) => async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const originalJson = res.json.bind(res);
    res.json = ((body: any) => {
      try {
        const info = paidRouteInfo(req.path);
        const rid = (res.locals as any).requestId;
        if (body && typeof body === "object" && !Array.isArray(body)) {
          const effRef =
            String(req.header("x-referrer") || (req.query as any).ref || (req.body as any)?.referrer || "").trim().slice(0, 80) || null;
          if (!body.meta || typeof body.meta !== "object") {
            body = {
              ...body,
              meta: {
                product: PRODUCT.id,
                version: PRODUCT.version,
                request_id: rid,
                price_paid: info ? `$${info.price}` : undefined,
                ref: effRef,
                attribution: PRODUCT.attribution,
                disclaimer: PRODUCT.disclaimer,
              },
            };
          } else if (!body.meta.request_id) {
            body = {
              ...body,
              meta: {
                ...body.meta,
                request_id: rid,
                price_paid: info ? `$${info.price}` : body.meta.price_paid,
                ref: effRef,
                attribution: PRODUCT.attribution,
              },
            };
          }
        }
      } catch {
        /* never fail a response on meta injection */
      }
      return originalJson(body);
    }) as any;
    try {
      await handler(req, res);
    } catch (err) {
      console.error("[paid] handler error:", (err as Error).message);
      if (!res.headersSent) res.status(500).json({ error: "internal_error", request_id: (res.locals as any).requestId });
    }
  };

  app.get(
    "/api/v1/search",
    wrapPaid(async (req, res) => {
      const q = String(req.query.q ?? "").trim();
      if (!q) {
        res.status(400).json({ error: "missing_q", hint: "Pass ?q=<query>, e.g. /api/v1/search?q=opening%20range%20breakout" });
        return;
      }
      const limit = Math.max(1, Math.min(Number(req.query.limit ?? 5) || 5, 10));
      const category = req.query.category ? String(req.query.category) : undefined;
      const verdict = req.query.verdict ? String(req.query.verdict) : undefined;
      res.json(doSearch(q, { limit, category, verdict }));
    }),
  );

  app.get(
    "/api/v1/cards/:id",
    wrapPaid(async (req, res) => {
      const { kb } = loadKB();
      const card = getCard(kb, String(req.params.id));
      if (!card) {
        res.status(404).json({ error: "not_found", id: String(req.params.id), hint: "Use GET /api/v1/catalog or /api/v1/search to find valid card ids." });
        return;
      }
      res.json(card);
    }),
  );

  app.get(
    "/api/v1/guides/:id",
    wrapPaid(async (req, res) => {
      const { kb } = loadKB();
      const guide = getGuide(kb, String(req.params.id));
      if (!guide) {
        res.status(404).json({ error: "not_found", id: String(req.params.id), valid_ids: kb.guides.map((g) => g.id), hint: "Use GET /api/v1/catalog for valid guide ids." });
        return;
      }
      res.json(guide);
    }),
  );

  app.get(
    "/api/v1/templates/:id",
    wrapPaid(async (req, res) => {
      const { kb } = loadKB();
      const t = getTemplate(kb, String(req.params.id));
      if (!t) {
        res.status(404).json({ error: "not_found", id: String(req.params.id), valid_ids: kb.templates.map((g) => g.id), hint: "Use GET /api/v1/catalog for valid template ids." });
        return;
      }
      res.json(t);
    }),
  );

  app.post(
    "/api/v1/prior-art",
    wrapPaid(async (req, res) => {
      const body = (req.body ?? {}) as any;
      const idea = String(body.idea ?? req.query.idea ?? "").trim();
      if (idea.length < 3) {
        res.status(400).json({ error: "missing_idea", hint: "POST JSON {idea: '...', market?: '...', timeframe?: '...'}." });
        return;
      }
      res.json(doPriorArt(idea, body.market ? String(body.market) : undefined, body.timeframe ? String(body.timeframe) : undefined));
    }),
  );

  app.post(
    "/api/v1/audit",
    wrapPaid(async (req, res) => {
      const body = (req.body ?? {}) as any;
      const plan = String(body.plan ?? req.query.plan ?? "").trim();
      if (plan.length < 10) {
        res.status(400).json({ error: "missing_plan", hint: "POST JSON {plan: '...'} with your strategy/backtest/prop-firm plan." });
        return;
      }
      res.json(doAudit(plan));
    }),
  );

  app.get(
    "/api/v1/bundle",
    wrapPaid(async (_req, res) => {
      res.json(doBundle());
    }),
  );

  // ---------- static landing / docs ----------
  const renderLanding = (res: Response) => {
    const indexPath = path.join(publicDir, "index.html");
    if (fs.existsSync(indexPath)) {
      let html = fs.readFileSync(indexPath, "utf8");
      html = html
        .replaceAll("{{PUBLIC_BASE_URL}}", cfg.publicBaseUrl)
        .replaceAll("{{GITHUB_URL}}", PRODUCT.repo)
        .replaceAll("{{CONTACT_EMAIL}}", cfg.contactEmail || "");
      res.setHeader("Cache-Control", "no-cache");
      res.type("text/html; charset=utf-8").send(html);
    } else {
      res.type("text/plain").send(`${PRODUCT.name}\n${PRODUCT.tagline}\n\nAPI docs: /llms.txt, /openapi.json, /api/v1/catalog\n`);
    }
  };
  app.get("/", (_req, res) => renderLanding(res));
  app.get("/index.html", (_req, res) => renderLanding(res));
  if (fs.existsSync(publicDir)) {
    app.use(
      express.static(publicDir, {
        index: false,
        maxAge: "5m",
        setHeaders: (res, filePath) => {
          if (filePath.endsWith(".html")) res.setHeader("Cache-Control", "no-cache");
        },
      }),
    );
  }
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "not_found", hint: "See /llms.txt or /openapi.json for available endpoints." });
  });

  app.use((req, res) => {
    res.status(404).json({ error: "not_found", path: req.path, hint: "See / or /llms.txt." });
  });

  // Error handler (bad JSON etc.)
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err && (err.type === "entity.parse.failed" || err instanceof SyntaxError)) {
      res.status(400).json({ error: "invalid_json", hint: "Request body must be valid JSON." });
      return;
    }
    console.error("[error]", err?.message || err);
    if (!res.headersSent) res.status(500).json({ error: "internal_error" });
  });

  return app;
}
