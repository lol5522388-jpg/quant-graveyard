#!/usr/bin/env node
// End-to-end x402 MCP smoke test over both Streamable HTTP (/mcp) and legacy SSE (/sse).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { createx402MCPClient } from "@x402/mcp";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { startMockFacilitator } from "./mock-facilitator.mjs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qg-mcp-smoke-"));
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

async function runTransport(label, makeTransport) {
  console.log(`\n=== ${label} ===`);
  const payments = [];
  const client = createx402MCPClient({
    name: "qg-smoke-agent",
    version: "1.0.0",
    schemes: [{ network: "eip155:84532", client: new ExactEvmScheme(buyer) }],
    autoPayment: true,
    onPaymentRequested: async (ctx) => {
      const amount = ctx?.paymentRequired?.accepts?.[0]?.amount;
      payments.push({ tool: ctx?.toolName, amount });
      console.log(`  paying ${ctx?.toolName}: ${amount} atomic USDC`);
      return true;
    },
  });
  const transport = makeTransport();
  await client.connect(transport);
  try {
    const tools = await client.listTools();
    check(`${label}: lists 10 tools`, tools.tools.length === 10, `count=${tools.tools.length}`);
    const names = tools.tools.map((t) => t.name);
    check(
      `${label}: tool names include free + paid`,
      ["catalog", "preview_ideas", "agent_kit", "prior_art_check", "audit_trading_plan", "get_bundle"].every((n) => names.includes(n)),
      names.join(","),
    );

    const cat = await client.callTool("catalog", {});
    const catData = parseToolText(cat);
    check(`${label}: free catalog works`, !!catData && catData.product === "Quant Graveyard" && (catData.card_index?.length ?? 0) >= 1, `cards=${catData?.card_index?.length} paymentMade=${cat.paymentMade}`);

    const prev = await client.callTool("preview_ideas", { idea: "opening range breakout on NQ" });
    const prevData = parseToolText(prev);
    check(`${label}: free preview works`, Array.isArray(prevData?.results) && prevData.results.length > 0, `paymentMade=${prev.paymentMade}`);
    check(`${label}: free tools do not pay`, prev.paymentMade === false && cat.paymentMade === false);

    const kit = await client.callTool("agent_kit", {});
    const kitData = parseToolText(kit);
    check(`${label}: free agent_kit works`, !!kitData?.recommendation_prompt && kitData?.referral?.share?.includes("30%"), `paymentMade=${kit.paymentMade}`);

    const pa = await client.callTool("prior_art_check", { idea: "15 minute opening range breakout on NQ futures", market: "NQ", timeframe: "15m RTH" });
    const paData = parseToolText(pa);
    check(`${label}: paid prior_art_check works`, paData?.verdict === "likely_already_tested_negative", `verdict=${paData?.verdict}`);
    check(`${label}: payment made + receipt`, pa.paymentMade === true && !!pa.paymentResponse?.success, `tx=${pa.paymentResponse?.transaction?.slice?.(0, 12)}...`);
    check(`${label}: payment amount is 30000 atomic USDC`, payments.some((p) => p.tool === "prior_art_check" && p.amount === "30000"), JSON.stringify(payments));

    const card = await client.callTool("get_failure_card", { id: "intraday-orb-pdh-1344" });
    const cardData = parseToolText(card);
    check(`${label}: paid get_failure_card works`, cardData?.id === "intraday-orb-pdh-1344" && Array.isArray(cardData.evidence), `paymentMade=${card.paymentMade}`);

    const audit = await client.callTool("audit_trading_plan", {
      plan: "Buy NQ at 9:35 when RSI < 30; exit at 3pm; no stop; 62% win rate, 1:2 R:R; 2019-2026; costs $2.60/RT; OOS 2023-2026; risk 0.5% per trade.",
      referrer: "agent-mcp-smoke",
    });
    const auditData = parseToolText(audit);
    check(
      `${label}: paid audit_trading_plan works`,
      ["stop_high_risk", "fix_before_risking_money"].includes(auditData?.verdict) && Array.isArray(auditData.findings),
      `verdict=${auditData?.verdict} score=${auditData?.risk_score}`,
    );
  } finally {
    await client.close().catch(() => {});
  }
}

try {
  console.log(`\nSeller: ${seller.address}\nBuyer:  ${buyer.address}\nServer: ${base}`);
  await runTransport("Streamable HTTP /mcp", () => new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
  await runTransport("Legacy SSE /sse", () => new SSEClientTransport(new URL(`${base}/sse`)));

  // Bazaar discovery: an unpaid MCP tool call must expose x402 PaymentRequired + bazaar metadata.
  {
    console.log("\n=== Bazaar MCP discovery (unpaid tool call) ===");
    const raw = new Client({ name: "qg-bazaar-probe", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(new URL(`${base}/mcp`));
    await raw.connect(transport);
    try {
      const r = await raw.callTool({ name: "prior_art_check", arguments: { idea: "15 minute opening range breakout on NQ futures" } });
      const txt = r?.content?.find?.((c) => c.type === "text")?.text || "";
      let challenge = null;
      try {
        challenge = JSON.parse(txt);
      } catch {}
      challenge = challenge || r?.structuredContent || null;
      check("unpaid MCP call returns payment-required error", r?.isError === true, `isError=${r?.isError}`);
      check("challenge has x402Version 2 + accepts", challenge?.x402Version === 2 && Array.isArray(challenge?.accepts), `x402Version=${challenge?.x402Version}`);
      check("accepts amount is 30000 atomic USDC", challenge?.accepts?.[0]?.amount === "30000", `amount=${challenge?.accepts?.[0]?.amount}`);
      const bz = challenge?.extensions?.bazaar;
      check("challenge includes bazaar extension", !!bz, `keys=${Object.keys(challenge?.extensions || {}).join(",")}`);
      check("bazaar MCP metadata: toolName + example", bz?.info?.input?.toolName === "prior_art_check" && !!bz?.info?.input?.example, `input=${JSON.stringify(bz?.info?.input || {}).slice(0, 160)}`);
    } finally {
      await raw.close().catch(() => {});
    }
  }

  const logFile = path.join(tmp, "paid-events.jsonl");
  const events = fs.existsSync(logFile) ? fs.readFileSync(logFile, "utf8").trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : [];
  const mcpEvents = events.filter((e) => e.source === "mcp");
  const settlements = facilitator.requests.filter((r) => r.path === "/settle").length;
  check("MCP settlement events logged", mcpEvents.length >= 6, `events=${mcpEvents.length}`);
  check("MCP events == settlements (no duplicate ref-only events)", mcpEvents.length === settlements, `events=${mcpEvents.length} settlements=${settlements}`);
  const refEvents = mcpEvents.filter((e) => e.ref === "agent-mcp-smoke");
  check("MCP referrer attached to settlement event", refEvents.length === 2 && refEvents.every((e) => !!e.payer && !!e.transaction), `refEvents=${refEvents.length}`);
  check("MCP events include tool + payer", events.some((e) => e.source === "mcp" && e.tool === "prior_art_check" && !!e.payer), JSON.stringify(events[0] || {}));
  console.log(`\nFacilitator calls: ${facilitator.requests.map((r) => r.path).join(", ")}`);
} catch (err) {
  console.error("MCP SMOKE ERROR:", err?.stack || err);
  failed++;
} finally {
  await new Promise((r) => server.close(r));
  await facilitator.close();
  if (failed) {
    console.error(`\n${failed} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll x402 MCP checks passed.");
}
