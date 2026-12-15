#!/usr/bin/env node
// End-to-end test of the local stdio bridge: standard MCP client -> bridge -> x402 HTTP API.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { startMockFacilitator } from "./mock-facilitator.mjs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qg-bridge-smoke-"));
const seller = privateKeyToAccount(generatePrivateKey());
const buyerKey = generatePrivateKey();
const buyer = privateKeyToAccount(buyerKey);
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

let failed = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failed++;
}
function parseToolText(result) {
  const text = result?.content?.find?.((c) => c.type === "text")?.text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

let client;
try {
  console.log(`\nBuyer: ${buyer.address}\nBridge -> ${base}\n`);
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(process.cwd(), "dist", "bridge.js")],
    cwd: process.cwd(),
    env: {
      ...process.env,
      QG_BASE_URL: base,
      QG_NETWORK: "eip155:84532",
      EVM_PRIVATE_KEY: buyerKey,
    },
    stderr: "pipe",
  });
  client = new Client({ name: "qg-bridge-smoke", version: "1.0.0" });
  await client.connect(transport);

  const tools = await client.listTools();
  check("bridge lists 10 tools", tools.tools.length === 10, `count=${tools.tools.length}`);

  const cat = parseToolText(await client.callTool({ name: "catalog", arguments: {} }));
  check("bridge: free catalog works", cat?.product === "Quant Graveyard" && (cat?.card_index?.length ?? 0) >= 1, `cards=${cat?.card_index?.length}`);

  const prev = parseToolText(await client.callTool({ name: "preview_ideas", arguments: { idea: "opening range breakout on NQ" } }));
  check("bridge: free preview works", Array.isArray(prev?.results) && prev.results.length > 0, `results=${prev?.results?.length}`);

  const paRaw = await client.callTool({
    name: "prior_art_check",
    arguments: { idea: "15 minute opening range breakout on NQ futures", market: "NQ", timeframe: "15m RTH" },
  });
  const pa = parseToolText(paRaw);
  if (!pa?.verdict) console.log("DEBUG prior_art raw:", JSON.stringify(paRaw).slice(0, 1200));
  check("bridge: paid prior_art_check works", pa?.verdict === "likely_already_tested_negative", `verdict=${pa?.verdict}`);
  check("bridge: prior-art top match is ORB", pa?.matches?.[0]?.id === "intraday-orb-pdh-1344", `top=${pa?.matches?.[0]?.id}`);

  const audit = parseToolText(
    await client.callTool({
      name: "audit_trading_plan",
      arguments: {
        plan: "Buy NQ at 9:35 when RSI < 30; exit at 3pm; no stop; 62% win rate, 1:2 R:R; 2019-2026; costs $2.60/RT; OOS 2023-2026; risk 0.5% per trade.",
      },
    }),
  );
  check("bridge: paid audit works", ["stop_high_risk", "fix_before_risking_money"].includes(audit?.verdict), `verdict=${audit?.verdict}`);

  const results = facilitator.requests.filter((r) => r.path === "/settle").length;
  check("bridge paid via x402 (mock settlements >= 2)", results >= 2, `settlements=${results}`);

  const logFile = path.join(tmp, "paid-events.jsonl");
  const events = fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8").trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : [];
  check("bridge paid events logged", events.length >= 2, `events=${events.length} tools=${[...new Set(events.map((e) => e.tool))].join(",")}`);
} catch (err) {
  console.error("BRIDGE SMOKE ERROR:", err?.stack || err);
  failed++;
} finally {
  try {
    await client?.close();
  } catch {}
  await new Promise((r) => server.close(r));
  await facilitator.close();
  if (failed) {
    console.error(`\n${failed} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll stdio bridge checks passed.");
}
