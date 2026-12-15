#!/usr/bin/env node
// Local mock x402 facilitator for tests and offline demos.
// It accepts any well-formed x402 payment payload and returns a synthetic
// settlement receipt. It does NOT verify signatures or move funds.
// For real payments use a production facilitator (Base mainnet: https://facilitator.payai.network,
// Base Sepolia: https://x402.org/facilitator) or your own.

import http from "node:http";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

function b64(obj) {
  return Buffer.from(JSON.stringify(obj)).toString("base64");
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

export function startMockFacilitator(opts = {}) {
  const network = opts.network || "eip155:84532";
  const requests = [];
  let counter = 0;
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (req.method === "GET" && path === "/supported") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          kinds: [
            { x402Version: 2, scheme: "exact", network },
            { x402Version: 2, scheme: "exact", network: "eip155:84532" },
          ],
          extensions: ["bazaar"],
          signers: {},
        }),
      );
      return;
    }
    if (req.method === "POST" && (path === "/verify" || path === "/settle")) {
      const body = await readBody(req);
      requests.push({ path, body });
      const payload = body.paymentPayload || {};
      const auth = payload?.payload?.authorization || payload?.payload || {};
      const payer = auth?.from || payload?.payload?.from || payload?.payer || "0x0000000000000000000000000000000000000001";
      const requirements = body.paymentRequirements || {};
      const net = requirements.network || network;
      res.writeHead(200, { "Content-Type": "application/json" });
      if (path === "/verify") {
        res.end(JSON.stringify({ isValid: true, payer }));
        return;
      }
      counter += 1;
      const tx = "0x" + crypto.createHash("sha256").update(`${counter}:${payer}:${requirements.amount || ""}`).digest("hex");
      const out = {
        success: true,
        transaction: tx,
        network: net,
        payer,
        amount: requirements.amount,
      };
      res.end(JSON.stringify(out));
      return;
    }
    if (req.method === "GET" && path === "/discovery/resources") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ items: [] }));
      return;
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "not_found", path }));
  });
  return new Promise((resolve) => {
    server.listen(opts.port ?? 0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : opts.port;
      resolve({
        url: `http://127.0.0.1:${port}`,
        port,
        requests,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

// CLI mode: node scripts/mock-facilitator.mjs [port]
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.argv[2] || 4030);
  startMockFacilitator({ port }).then((f) => {
    console.log(`Mock x402 facilitator listening on ${f.url}`);
    console.log("Use with: FACILITATOR_URL=" + f.url + " PAYMENT_NETWORK=eip155:84532 PAY_TO_ADDRESS=0x... PAYMENT_MODE=x402 npm start");
    console.log("WARNING: mock facilitator does not verify payments or move funds — local testing only.");
  });
}
