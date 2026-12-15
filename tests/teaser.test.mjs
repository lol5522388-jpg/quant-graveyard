import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { startMockFacilitator } from "../scripts/mock-facilitator.mjs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qg-teaser-test-"));
const facilitator = await startMockFacilitator({ network: "eip155:84532" });
process.env.PAYMENT_MODE = "x402";
process.env.PAYMENT_NETWORK = "eip155:84532";
process.env.PAY_TO_ADDRESS = "0x1111111111111111111111111111111111111111";
process.env.FACILITATOR_URL = facilitator.url;
process.env.DATA_DIR = tmp;
process.env.FREE_RATE_PER_MINUTE = "2";
process.env.PORT = "0";
process.env.PUBLIC_BASE_URL = "http://127.0.0.1:0";

const { loadConfig } = await import("../dist/config.js");
const { createPaymentRuntime } = await import("../dist/payments.js");
const { createApp } = await import("../dist/app.js");
const cfg = loadConfig();
const runtime = await createPaymentRuntime(cfg);
const app = createApp(cfg, runtime);
const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const base = `http://127.0.0.1:${server.address().port}`;

test.after(async () => {
  await new Promise((r) => server.close(r));
  await facilitator.close();
});

test("free preview and unpaid 402 teasers share one rate-limit budget", async () => {
  // 2 free calls allowed per minute; preview #1 and #2 succeed.
  const p1 = await fetch(`${base}/api/v1/preview?q=orb`);
  assert.equal(p1.status, 200);
  const p2 = await fetch(`${base}/api/v1/preview?q=orb`);
  assert.equal(p2.status, 200);
  // Budget is now exhausted: an unpaid paid route that would otherwise return
  // a free 402 teaser must be rate-limited instead.
  const t1 = await fetch(`${base}/api/v1/search?q=opening%20range%20breakout`);
  assert.equal(t1.status, 429);
  const b1 = await t1.json();
  assert.equal(b1.error, "rate_limited");
  assert.ok(t1.headers.get("retry-after"));
  // The prior-art teaser shares the same bucket too.
  const t2 = await fetch(`${base}/api/v1/prior-art`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea: "opening range breakout" }),
  });
  assert.equal(t2.status, 429);
});

test("unpaid paid routes still return 402 when the free budget is available", async () => {
  // New app instance so the in-memory limiter starts fresh.
  process.env.FREE_RATE_PER_MINUTE = "10";
  const cfg2 = loadConfig();
  const rt2 = await createPaymentRuntime(cfg2);
  const app2 = createApp(cfg2, rt2);
  const s2 = await new Promise((resolve) => {
    const s = app2.listen(0, "127.0.0.1", () => resolve(s));
  });
  const b2 = `http://127.0.0.1:${s2.address().port}`;
  try {
    const r = await fetch(`${b2}/api/v1/search?q=opening%20range%20breakout`);
    assert.equal(r.status, 402);
    const h = r.headers.get("payment-required");
    assert.ok(h);
    const decoded = JSON.parse(Buffer.from(h, "base64").toString("utf8"));
    assert.equal(decoded.x402Version, 2);
    assert.equal(decoded.accepts[0].amount, "10000");
    const body = await r.json();
    assert.ok(body.preview?.results?.length > 0);

    // Unpaid guide preview must not include the paid tldr bullets.
    const g = await fetch(`${b2}/api/v1/guides/look-ahead-audit`);
    assert.equal(g.status, 402);
    const gb = await g.json();
    assert.equal(gb.preview.id, "look-ahead-audit");
    assert.ok(!("tldr" in gb.preview));
    assert.ok(!("content" in gb.preview));
  } finally {
    await new Promise((r) => s2.close(r));
  }
});
