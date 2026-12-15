import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qg-api-test-"));
process.env.PAYMENT_MODE = "free";
process.env.PORT = "0";
process.env.FREE_RATE_PER_MINUTE = "1000";
process.env.DATA_DIR = tmp;
process.env.PUBLIC_BASE_URL = "http://127.0.0.1:0";
process.env.PAY_TO_ADDRESS = "";
delete process.env.KB_PATH;

const { loadConfig } = await import("../dist/config.js");
const { createPaymentRuntime } = await import("../dist/payments.js");
const { createApp } = await import("../dist/app.js");
const { loadKB } = await import("../dist/kb.js");
const { kb } = loadKB();
const N = { cards: kb.cards.length, guides: kb.guides.length, templates: kb.templates.length };

const cfg = loadConfig();
const runtime = await createPaymentRuntime(cfg);
const app = createApp(cfg, runtime);
const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
cfg.publicBaseUrl = base;

test.after(async () => {
  await new Promise((r) => server.close(r));
});

async function get(p) {
  const r = await fetch(base + p);
  const text = await r.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { r, text, json };
}

test("healthz reports counts and preview mode", async () => {
  const { r, json } = await get("/healthz");
  assert.equal(r.status, 200);
  assert.equal(json.status, "ok");
  assert.equal(json.payment_mode, "free");
  assert.equal(json.cards, N.cards);
  assert.equal(json.guides, N.guides);
  assert.equal(json.templates, N.templates);
});

test("catalog is free, complete and agent-readable", async () => {
  const { r, json } = await get("/api/v1/catalog");
  assert.equal(r.status, 200);
  assert.equal(json.product, "Quant Graveyard");
  assert.equal(json.collections.cards, N.cards);
  assert.equal(json.card_index.length, N.cards);
  assert.equal(json.guide_index.length, N.guides);
  assert.equal(json.template_index.length, N.templates);
  assert.equal(json.tools.length, 10);
  assert.ok(json.exclusions.includes("Live and forward-tested strategies"));
  assert.ok(json.disclaimer.includes("Not financial advice"));
  assert.equal(json.pricing.prices.find((p) => p.tool === "prior_art_check").price_usd, 0.03);
  assert.equal(json.pricing.prices.find((p) => p.tool === "get_bundle").price_usd, 0.25);
});

test("preview is free, returns only titles/one-liners, and requires q", async () => {
  const ok = await get("/api/v1/preview?q=opening%20range%20breakout");
  assert.equal(ok.r.status, 200);
  assert.equal(ok.json.free_preview, true);
  assert.ok(ok.json.results.length > 0);
  assert.ok(!("evidence" in ok.json.results[0]));
  const bad = await get("/api/v1/preview");
  assert.equal(bad.r.status, 400);
  assert.equal(bad.json.error, "missing_q");
});

test("sample, pricing, referral-program, stats are free", async () => {
  const s = await get("/api/v1/sample");
  assert.equal(s.r.status, 200);
  assert.equal(s.json.card.id, "intraday-orb-pdh-1344");
  const p = await get("/api/v1/pricing");
  assert.equal(p.r.status, 200);
  assert.equal(p.json.currency, "USDC");
  const r = await get("/api/v1/referral-program");
  assert.equal(r.r.status, 200);
  assert.ok(r.json.share.includes("30%"));
  const st = await get("/api/v1/stats");
  assert.equal(st.r.status, 200);
  assert.equal(st.json.total_paid_events, 0);
  assert.ok(!("by_ref" in st.json));
});

test("agent-kit is free and gives AI agents a recommendation prompt + referral terms", async () => {
  const { r, json } = await get("/api/v1/agent-kit");
  assert.equal(r.status, 200);
  assert.ok(json.recommendation_prompt.includes("prior_art_check"));
  assert.ok(json.when_to_recommend.length >= 3);
  assert.ok(json.example_dialogues.length >= 3);
  assert.ok(json.referral.share.includes("30%"));
  assert.ok(json.disclosure_rules.length >= 3);
  assert.equal(json.links.repo, "https://github.com/lol5522388-jpg/quant-graveyard");
  assert.ok(json.why_recommend.length >= 3);
});

test("x402-service manifest is served for registries", async () => {
  const { r, json } = await get("/.well-known/x402-service.json");
  assert.equal(r.status, 200);
  assert.equal(json.x402, "1.0");
  assert.equal(json.name, "quant-graveyard");
  assert.ok(json.description.length <= 256, "manifest description must be <=256 chars");
  assert.equal(json.payment.chain, "base");
  // In free-mode tests there is no configured payTo; production x402 mode must have one.
  assert.ok(json.payment.address === "" || /^0x[0-9a-fA-F]{40}$/.test(json.payment.address));
  assert.equal(json.endpoint, `${json.mcp.replace(/\/mcp$/, "")}/api/v1/prior-art`);
});

test("llms.txt, for-ai-agents.md, robots, sitemap, openapi, favicon are served", async () => {
  const llms = await get("/llms.txt");
  assert.equal(llms.r.status, 200);
  assert.ok(llms.text.startsWith("# Quant Graveyard"));
  assert.ok(llms.text.includes("prior_art_check"));
  const fa = await get("/for-ai-agents.md");
  assert.equal(fa.r.status, 200);
  assert.ok(fa.text.includes("prior_art_check"));
  const robots = await get("/robots.txt");
  assert.equal(robots.r.status, 200);
  assert.ok(robots.text.includes("Sitemap:"));
  const sm = await get("/sitemap.xml");
  assert.equal(sm.r.status, 200);
  const fav = await fetch(base + "/favicon.svg");
  assert.equal(fav.status, 200);
  const ico = await fetch(base + "/favicon.ico");
  assert.equal(ico.status, 200);
});

test("openapi has x-payment-info on every paid op and security: []", async () => {
  const { r, json } = await get("/openapi.json");
  assert.equal(r.status, 200);
  assert.equal(json.openapi, "3.1.0");
  assert.ok(json.info["x-guidance"]);
  assert.equal(json["x-agentcash-guidance"].llmsTxtUrl, base + "/llms.txt");
  const freeOps = ["/api/v1/catalog", "/api/v1/preview", "/api/v1/sample", "/api/v1/pricing", "/api/v1/agent-kit"];
  for (const p of freeOps) {
    const op = json.paths[p].get;
    assert.deepEqual(op.security, [], `${p} should be security: []`);
    assert.ok(!op["x-payment-info"], `${p} should not be paid`);
  }
  const paidOps = [
    ["/api/v1/search", "get"],
    ["/api/v1/cards/{id}", "get"],
    ["/api/v1/guides/{id}", "get"],
    ["/api/v1/templates/{id}", "get"],
    ["/api/v1/prior-art", "post"],
    ["/api/v1/audit", "post"],
    ["/api/v1/bundle", "get"],
  ];
  for (const [p, m] of paidOps) {
    const op = json.paths[p][m];
    assert.deepEqual(op.security, [], `${p} security`);
    assert.equal(op["x-payment-info"].protocols[0].x402 !== undefined, true, `${p} protocols`);
    assert.equal(op["x-payment-info"].price.currency, "USD");
    assert.equal(op["x-payment-info"].price.mode, "fixed");
    assert.match(op["x-payment-info"].price.amount, /^\d+\.\d+$/);
    assert.ok(op.responses["402"], `${p} 402 response`);
    assert.ok(op.responses["200"].content["application/json"].schema, `${p} output schema`);
  }
  assert.equal(json.paths["/api/v1/prior-art"].post["x-payment-info"].price.amount, "0.030000");
  assert.ok(json.paths["/api/v1/prior-art"].post.requestBody.content["application/json"].schema);
  assert.ok(json.paths["/api/v1/cards/{id}"].get.parameters[0].schema);
});

test("landing page renders with resolved base URL and no placeholders", async () => {
  const { r, text } = await get("/");
  assert.equal(r.status, 200);
  assert.ok(text.includes("what already died"));
  assert.ok(text.includes("prior_art_check"));
  assert.ok(!text.includes("{{PUBLIC_BASE_URL}}"));
  assert.ok(!text.includes("{{GITHUB_URL}}"));
  assert.ok(text.includes(base + "/mcp"));
  assert.ok(text.includes("中文摘要"));
  // Direct /index.html must also be rendered (not raw template with placeholders).
  const idx = await get("/index.html");
  assert.equal(idx.r.status, 200);
  assert.ok(!idx.text.includes("{{PUBLIC_BASE_URL}}"));
  assert.ok(!idx.text.includes("{{GITHUB_URL}}"));
});

test("unknown API route returns JSON 404", async () => {
  const { r, json } = await get("/api/v1/nope");
  assert.equal(r.status, 404);
  assert.equal(json.error, "not_found");
});

test("paid route is open in explicit free preview mode (with warning semantics)", async () => {
  const { r, json } = await get("/api/v1/cards/intraday-orb-pdh-1344");
  assert.equal(r.status, 200);
  assert.equal(json.id, "intraday-orb-pdh-1344");
  assert.ok(!("_source_files" in json));
});
