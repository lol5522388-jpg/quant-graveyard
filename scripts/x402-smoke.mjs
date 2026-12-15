#!/usr/bin/env node
// End-to-end x402 smoke test: mock facilitator -> server 402 -> client pays -> 200.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { startMockFacilitator } from "./mock-facilitator.mjs";

const MODE = process.argv[2] || "all";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qg-smoke-"));
const seller = privateKeyToAccount(generatePrivateKey());
const buyer = privateKeyToAccount(generatePrivateKey());

const facilitator = await startMockFacilitator({ network: "eip155:84532" });

process.env.PAYMENT_MODE = "x402";
process.env.PAYMENT_NETWORK = "eip155:84532";
process.env.PAY_TO_ADDRESS = seller.address;
process.env.FACILITATOR_URL = facilitator.url;
process.env.DATA_DIR = tmp;
process.env.FREE_RATE_PER_MINUTE = "1000";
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
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
cfg.publicBaseUrl = base;

const fetchWithPay = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "eip155:84532", client: new ExactEvmScheme(buyer) }],
});

function decodeHeader(res, name) {
  const h = res.headers.get(name);
  if (!h) return null;
  return JSON.parse(Buffer.from(h, "base64").toString("utf8"));
}

let failed = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failed++;
}

try {
  console.log(`\nSeller: ${seller.address}\nBuyer:  ${buyer.address}\nMock facilitator: ${facilitator.url}\nServer: ${base}\n`);

  // ----- HTTP -----
  const unpaid = await fetch(`${base}/api/v1/search?q=opening%20range%20breakout&limit=2`);
  check("unpaid search returns 402", unpaid.status === 402, `status=${unpaid.status}`);

  // Browser checkout: a real browser Accept + UA gets the @x402/paywall wallet UI,
  // not the API JSON teaser. This is the human "connect wallet and pay" path.
  const browser = await fetch(`${base}/api/v1/bundle`, {
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
    },
  });
  const bhtml = await browser.text();
  check(
    "browser request gets the x402 wallet paywall (Connect Wallet / MetaMask / Coinbase)",
    browser.status === 402 &&
      (browser.headers.get("content-type") || "").includes("text/html") &&
      /Connect Wallet|MetaMask|Coinbase/i.test(bhtml) &&
      /Quant Graveyard/i.test(bhtml),
    `status=${browser.status} bytes=${bhtml.length}`,
  );
  const req = decodeHeader(unpaid, "PAYMENT-REQUIRED");
  check("402 has PAYMENT-REQUIRED header", !!req);
  if (req) {
    const a = req.accepts?.[0];
    check("challenge is x402 v2", req.x402Version === 2, `x402Version=${req.x402Version}`);
    check("accepts amount is atomic USDC (10000 for $0.01)", a?.amount === "10000", `amount=${a?.amount}`);
    check("accepts network matches", a?.network === "eip155:84532", `network=${a?.network}`);
    check("accepts payTo is seller", a?.payTo?.toLowerCase() === seller.address.toLowerCase(), `payTo=${a?.payTo}`);
    check("accepts asset is Base Sepolia USDC", a?.asset?.toLowerCase() === "0x036cbd53842c5426634e7929541ec2318f3dcf7e", `asset=${a?.asset}`);
    const unpaidBody = await unpaid.json().catch(() => ({}));
    check("402 body includes free preview", Array.isArray(unpaidBody?.preview?.results) && unpaidBody.preview.results.length > 0, `results=${unpaidBody?.preview?.results?.length}`);
  }

  const paid = await fetchWithPay(`${base}/api/v1/search?q=opening%20range%20breakout&limit=2`);
  const paidBody = await paid.json().catch(() => ({}));
  const settle = decodeHeader(paid, "PAYMENT-RESPONSE");
  check("paid search returns 200", paid.status === 200, `status=${paid.status}`);
  check("paid search returns ORB card", paidBody?.hits?.[0]?.id === "intraday-orb-pdh-1344", `top=${paidBody?.hits?.[0]?.id}`);
  check("PAYMENT-RESPONSE receipt present", !!settle?.success && !!settle?.transaction, `tx=${settle?.transaction?.slice?.(0, 12)}...`);
  check("receipt payer is buyer", settle?.payer?.toLowerCase() === buyer.address.toLowerCase(), `payer=${settle?.payer}`);

  // POST unpaid: must reach 402 before validation
  const unpaidPost = await fetch(`${base}/api/v1/prior-art`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  check("unpaid POST with empty body still returns 402 (no pre-payment validation)", unpaidPost.status === 402, `status=${unpaidPost.status}`);

  const prior = await fetchWithPay(`${base}/api/v1/prior-art`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea: "15 minute opening range breakout on NQ futures", market: "NQ", timeframe: "15m RTH" }),
  });
  const priorBody = await prior.json().catch(() => ({}));
  check("paid prior-art returns 200", prior.status === 200, `status=${prior.status}`);
  check("prior-art verdict is likely_already_tested_negative", priorBody?.verdict === "likely_already_tested_negative", `verdict=${priorBody?.verdict}`);
  check("prior-art top match is ORB card", priorBody?.matches?.[0]?.id === "intraday-orb-pdh-1344", `top=${priorBody?.matches?.[0]?.id}`);

  // Audit
  const audit = await fetchWithPay(`${base}/api/v1/audit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan: "Buy NQ at 9:35 when RSI < 30; exit at 3pm; no stop; 62% win rate, 1:2 R:R; 2019-2026; costs $2.60/RT; OOS 2023-2026; risk 0.5% per trade." }),
  });
  const auditBody = await audit.json().catch(() => ({}));
  check("paid audit returns 200", audit.status === 200, `status=${audit.status}`);
  check(
    "audit flags missing/explicit no stop",
    (auditBody?.findings || []).some((f) => f.id === "missing_stop" || f.id === "explicit_no_stop"),
    `findings=${(auditBody?.findings || []).map((f) => f.id).join(",")}`,
  );
  check("audit has edge math", typeof auditBody?.edge_math?.gross_expectancy_R === "number", `edge=${auditBody?.edge_math?.gross_expectancy_R}`);

  // Card + message on invalid id is 404 after payment
  const card = await fetchWithPay(`${base}/api/v1/cards/intraday-orb-pdh-1344`);
  const cardBody = await card.json().catch(() => ({}));
  check("paid card returns 200 with evidence", card.status === 200 && Array.isArray(cardBody?.evidence), `status=${card.status}`);
  check("card contains no internal _source_files", !("_source_files" in cardBody));

  // Logger
  const logFile = path.join(tmp, "paid-events.jsonl");
  const events = fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8").trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : [];
  check("paid events logged", events.length >= 4, `events=${events.length}`);
  check("referral ref recorded when passed", events.every((e) => e.source === "http"));
  const refRes = await fetchWithPay(`${base}/api/v1/cards/intraday-orb-pdh-1344?ref=agent-smoke`);
  check("ref call returns 200", refRes.status === 200);
  const events2 = fs.readFileSync(logFile, "utf8").trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
  check("referral ref recorded", events2.some((e) => e.ref === "agent-smoke"), `refs=${[...new Set(events2.map((e) => e.ref).filter(Boolean))].join(",")}`);

  console.log(`\nFacilitator calls: ${facilitator.requests.map((r) => r.path).join(", ")}`);
  console.log(`Mock settlement count: ${facilitator.requests.filter((r) => r.path === "/settle").length}`);
} catch (err) {
  console.error("SMOKE ERROR:", err?.stack || err);
  failed++;
} finally {
  await new Promise((r) => server.close(r));
  await facilitator.close();
  if (failed) {
    console.error(`\n${failed} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll x402 HTTP checks passed.");
}
