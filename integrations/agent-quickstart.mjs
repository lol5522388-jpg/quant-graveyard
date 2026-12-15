#!/usr/bin/env node
// Minimal custom-agent example: free preview -> paid prior_art_check over x402.
// Requires: EVM_PRIVATE_KEY (buyer wallet with USDC on Base), optional QG_BASE_URL.
// This moves real USDC on Base ($0.03 for prior-art). Never commit or log the key.
//
//   EVM_PRIVATE_KEY=0x... node integrations/agent-quickstart.mjs
//   EVM_PRIVATE_KEY=0x... QG_BASE_URL=https://... node integrations/agent-quickstart.mjs "my trading idea"
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const base = (process.env.QG_BASE_URL || "https://ib4djbdiywb554ym7t4qdrw43i.srv.us").replace(/\/+$/, "");
const key = process.env.EVM_PRIVATE_KEY || process.env.QG_PRIVATE_KEY;
const idea = process.argv.slice(2).join(" ") || "15 minute opening range breakout on NQ futures";
if (!key) {
  console.error("Set EVM_PRIVATE_KEY to a buyer wallet with USDC on Base (mainnet calls cost real USDC).");
  process.exit(1);
}
if (!/^0x[0-9a-fA-F]{64}$/.test(key)) {
  console.error("EVM_PRIVATE_KEY does not look like a 32-byte hex private key.");
  process.exit(1);
}
const buyer = privateKeyToAccount(key);
console.log(`base: ${base}\nbuyer: ${buyer.address}\nidea: ${idea}\n`);

// 1) Free: preview titles + one-line verdicts.
const prevRes = await fetch(`${base}/api/v1/preview?q=${encodeURIComponent(idea)}`);
const prev = await prevRes.json();
console.log(`free preview: ${prev.results?.length ?? 0} match(es)`);
for (const r of prev.results ?? []) console.log(`  - ${r.id} [${r.verdict}] ${r.one_liner}`);

// 2) Paid: prior_art_check ($0.03). x402 signs + retries automatically.
const payFetch = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "eip155:8453", client: new ExactEvmScheme(buyer) }],
});
const res = await payFetch(`${base}/api/v1/prior-art`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Referrer": process.env.QG_REFERRER || "quickstart-agent" },
  body: JSON.stringify({ idea, market: process.env.QG_MARKET || undefined, timeframe: process.env.QG_TIMEFRAME || undefined }),
});
const text = await res.text();
let data;
try { data = JSON.parse(text); } catch { data = null; }
console.log(`\npaid prior_art_check: HTTP ${res.status}`);
if (!data) { console.log(text.slice(0, 800)); process.exit(1); }
console.log(`verdict: ${data.verdict} | confidence: ${data.confidence}`);
for (const m of data.matches ?? []) console.log(`  - ${m.id} [${m.verdict}] relevance=${m.relevance} basis=${m.basis}`);
console.log(`next: ${data.next_experiment?.summary || "(see payload)"}`);
console.log(`meta.price_paid: ${data.meta?.price_paid} | ref: ${data.meta?.ref}`);
console.log("\nReminder: research/education only, not financial advice; prior art is not a signal or guarantee.");
