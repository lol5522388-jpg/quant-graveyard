#!/usr/bin/env node
// Real Base-mainnet paid-call smoke test against the live tunnel.
// Requires the buyer wallet to hold a little USDC on Base (e.g. $1) and a live URL.
//
// Usage (from products/quant-graveyard):
//   node scripts/live-paid-test.mjs
//   node scripts/live-paid-test.mjs --buyer 0x...   # only print the buyer address / balance
//
// Reads:
//   live-url.txt           -> public base URL (or QG_LIVE_URL env)
//   wallets.json           -> buyer/seller keys, kept OUTSIDE OneDrive:
//                             Windows: %LOCALAPPDATA%\quant-graveyard\wallets.json
//                             other:   ~/.quant-graveyard/wallets.json
//                             (override with QG_WALLET_FILE)
//   .env                   -> PAY_TO_ADDRESS (for the balance delta)
// Never prints private keys. If the buyer is unfunded it reports the facilitator error.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { privateKeyToAccount } from "viem/accounts";
import { createPublicClient, http, formatUnits, getAddress } from "viem";
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const ERC20 = [{ name: "balanceOf", type: "function", stateMutability: "view", inputs: [{ name: "a", type: "address" }], outputs: [{ name: "", type: "uint256" }] }];

function readEnv(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

const env = readEnv(path.join(ROOT, ".env"));
const walletFile =
  process.env.QG_WALLET_FILE ||
  (process.platform === "win32"
    ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "quant-graveyard", "wallets.json")
    : path.join(os.homedir(), ".quant-graveyard", "wallets.json"));
if (!fs.existsSync(walletFile)) {
  console.error(`Wallet file not found: ${walletFile}\nSet QG_WALLET_FILE or create it (seller/buyer keys).`);
  process.exit(1);
}
const wallets = JSON.parse(fs.readFileSync(walletFile, "utf8"));
const buyer = privateKeyToAccount(wallets.buyer.privateKey);
const payTo = getAddress(env.PAY_TO_ADDRESS || wallets.seller.address);
const base = (process.env.QG_LIVE_URL || (fs.existsSync(path.join(ROOT, "live-url.txt")) ? fs.readFileSync(path.join(ROOT, "live-url.txt"), "utf8").trim() : "")).replace(/\/+$/, "");
if (!base) { console.error("No live URL (live-url.txt / QG_LIVE_URL)."); process.exit(1); }

const rpc = createPublicClient({ transport: http("https://mainnet.base.org", { timeout: 15000 }) });
const bal = async (a) => formatUnits(await rpc.readContract({ address: USDC, abi: ERC20, functionName: "balanceOf", args: [a] }), 6);

const before = await bal(payTo);
const buyerBal = await bal(buyer.address);
console.log(`live:  ${base}`);
console.log(`buyer: ${buyer.address}  USDC=${buyerBal}`);
console.log(`payTo: ${payTo}  USDC(before)=${before}  (${/^0xFC8896/i.test(payTo) ? "local self-custody seller" : "configured PAY_TO"})`);

if (process.argv.includes("--buyer")) {
  console.log("\nSend a little USDC on Base (e.g. $1) from Binance to the buyer address above, then re-run without --buyer.");
  process.exit(0);
}
if (Number(buyerBal) < 0.02) {
  console.error("\nBuyer has < $0.02 USDC on Base. Withdraw a little USDC (network: Base) from Binance to the buyer address, then re-run.");
  process.exit(2);
}

const fetchWithPay = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "eip155:8453", client: new ExactEvmScheme(buyer) }],
});

const started = Date.now();
try {
  const r = await fetchWithPay(`${base}/api/v1/prior-art`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea: "15 minute opening range breakout on NQ futures", market: "NQ", timeframe: "15m RTH" }),
  });
  const text = await r.text();
  let body = text;
  try { body = JSON.parse(text); } catch { }
  console.log(`\nHTTP ${r.status} in ${Date.now() - started}ms`);
  for (const h of ["payment-response", "x-payment-response", "x-qg-request-id", "x-qg-price-paid"]) {
    const v = r.headers.get(h);
    if (v) console.log(`${h}: ${v}`);
  }
  if (typeof body === "object" && body) {
    console.log("verdict:", body.verdict, "| confidence:", body.confidence);
    console.log("top match:", body.matches?.[0]?.id, "| meta.ref:", body.meta?.ref, "| price_paid:", body.meta?.price_paid);
  } else {
    console.log(String(body).slice(0, 600));
  }
  const after = await bal(payTo);
  console.log(`payTo USDC(after)=${after}  delta=${(Number(after) - Number(before)).toFixed(6)}`);
  if (r.status !== 200) process.exit(1);
} catch (e) {
  console.error(`\nPayment call failed: ${e?.message || e}`);
  const after = await bal(payTo).catch(() => "?");
  console.log(`payTo USDC(after)=${after}`);
  process.exit(1);
}
