#!/usr/bin/env node
// One-shot Render deployment for Quant Graveyard (Docker web service + secret-file KB).
// Requires a Render API key in RENDER_API_KEY or
//   %LOCALAPPDATA%\quant-graveyard\render-api-key.txt
// and a public GitHub repo at https://github.com/lol5522388-jpg/quant-graveyard.
// The full KB is uploaded as a Render Secret File (mounted at /etc/secrets/kb.json),
// so it never enters the public repo.
//
//   RENDER_API_KEY=rnd_... node scripts/deploy-render.mjs
//   node scripts/deploy-render.mjs --dry-run      # show the request, no API call
//
// Render free web services spin down after 15 idle minutes; keep-alive is separate.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.render.com/v1";
const DRY = process.argv.includes("--dry-run");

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
const localEnv = readEnv(path.join(ROOT, ".env"));
const keyFile = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "quant-graveyard", "render-api-key.txt");
const token = (process.env.RENDER_API_KEY || (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, "utf8") : "")).trim();
if (!token && !DRY) {
  console.error(`No Render API key. Save it to ${keyFile} (or set RENDER_API_KEY).`);
  process.exit(1);
}
const KB = fs.readFileSync(path.join(ROOT, "content", "kb.json"), "utf8");
const SERVICE_NAME = "quant-graveyard";
const REPO = "https://github.com/lol5522388-jpg/quant-graveyard";

async function api(method, p, body) {
  const r = await fetch(API + p, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch { }
  return { status: r.status, text, json: j };
}

// 1) workspace owner
let ownerId = process.env.RENDER_OWNER_ID;
if (!ownerId && !DRY) {
  const o = await api("GET", "/owners?limit=20");
  if (o.status !== 200) { console.error("owners failed:", o.status, o.text.slice(0, 300)); process.exit(1); }
  const first = Array.isArray(o.json) ? o.json[0]?.owner || o.json[0] : o.json?.owners?.[0]?.owner || o.json?.owners?.[0];
  ownerId = first?.id;
}
if (DRY && !ownerId) ownerId = "owner-dry-run";
if (!ownerId) { console.error("Could not determine ownerId; set RENDER_OWNER_ID."); process.exit(1); }
console.log("ownerId:", ownerId);

// 2) reuse an existing service of the same name, otherwise create it
const list = DRY ? { json: [] } : await api("GET", "/services?limit=100");
const existing = (Array.isArray(list.json) ? list.json : list.json?.services || [])
  .map((x) => x?.service || x)
  .find((s) => s?.name === SERVICE_NAME);
let service = existing;
if (!service) {
  const payload = {
    type: "web_service",
    name: SERVICE_NAME,
    ownerId,
    repo: REPO,
    branch: "main",
    autoDeploy: "yes",
    envVars: [
      { key: "PUBLIC_BASE_URL", value: `https://${SERVICE_NAME}.onrender.com` },
      { key: "KB_PATH", value: "/etc/secrets/kb.json" },
      { key: "DATA_DIR", value: "/app/data" },
      { key: "PAYMENT_MODE", value: "x402" },
      { key: "PAYMENT_NETWORK", value: "eip155:8453" },
      { key: "PAY_TO_ADDRESS", value: (localEnv.PAY_TO_ADDRESS || "0xFC8896F46cDA52d55cEAE6eb3537B0994Fd4be9e").trim() },
      { key: "FACILITATOR_URL", value: "https://facilitator.payai.network" },
      { key: "CONTACT_EMAIL", value: "lol5522388@gmail.com" },
      { key: "NODE_ENV", value: "production" },
      { key: "TRUST_PROXY", value: "1" },
      { key: "PORT", value: "10000" },
      { key: "FREE_RATE_PER_MINUTE", value: "60" },
      { key: "MCP_SESSIONS_PER_MINUTE", value: "60" },
      { key: "MAX_MCP_SESSIONS", value: "500" },
    ],
    secretFiles: [{ name: "kb.json", content: KB }],
    serviceDetails: {
      env: "docker",
      runtime: "docker",
      plan: "free",
      region: "oregon",
      numInstances: 1,
      healthCheckPath: "/healthz",
      envSpecificDetails: { dockerfilePath: "./Dockerfile", dockerContext: ".", dockerCommand: "" },
    },
  };
  if (DRY) { console.log(JSON.stringify({ ...payload, secretFiles: [{ name: "kb.json", content: `<${KB.length} chars>` }] }, null, 2)); process.exit(0); }
  const c = await api("POST", "/services", payload);
  if (c.status !== 201 && c.status !== 200) { console.error("create failed:", c.status, c.text.slice(0, 800)); process.exit(1); }
  service = c.json?.service || c.json;
  console.log("created service:", service.id, service.serviceDetails?.url || "");
} else {
  console.log("existing service:", service.id, service.serviceDetails?.url || "");
}

// 3) ensure the secret file + env are present on an existing service
if (existing) {
  const sf = await api("PUT", `/services/${service.id}/secret-files`, [{ name: "kb.json", content: KB }]);
  if (sf.status >= 300) console.error("secret-file update failed:", sf.status, sf.text.slice(0, 300));
  else console.log("secret file kb.json updated");
}

// 4) resolve the URL, make PUBLIC_BASE_URL match it, then wait for a live deploy
const detail = await api("GET", `/services/${service.id}`);
const svc = detail.json?.service || detail.json || service;
const url = (svc?.serviceDetails?.url || service?.serviceDetails?.url || `https://${SERVICE_NAME}.onrender.com`).replace(/\/+$/, "");
console.log("service URL:", url);
const envUpdate = await api("PUT", `/services/${service.id}/env-vars`, [
  { key: "PUBLIC_BASE_URL", value: url },
  { key: "KB_PATH", value: "/etc/secrets/kb.json" },
  { key: "DATA_DIR", value: "/app/data" },
  { key: "PAYMENT_MODE", value: "x402" },
  { key: "PAYMENT_NETWORK", value: "eip155:8453" },
  { key: "PAY_TO_ADDRESS", value: (localEnv.PAY_TO_ADDRESS || "0xFC8896F46cDA52d55cEAE6eb3537B0994Fd4be9e").trim() },
  { key: "FACILITATOR_URL", value: "https://facilitator.payai.network" },
  { key: "CONTACT_EMAIL", value: "lol5522388@gmail.com" },
  { key: "NODE_ENV", value: "production" },
  { key: "TRUST_PROXY", value: "1" },
  { key: "PORT", value: "10000" },
  { key: "FREE_RATE_PER_MINUTE", value: "60" },
  { key: "MCP_SESSIONS_PER_MINUTE", value: "60" },
  { key: "MAX_MCP_SESSIONS", value: "500" },
]);
console.log("env update:", envUpdate.status, envUpdate.status >= 300 ? envUpdate.text.slice(0, 300) : "ok");

for (let i = 0; i < 90; i++) {
  await new Promise((r) => setTimeout(r, 10000));
  try {
    const h = await fetch(`${url}/healthz`, { signal: AbortSignal.timeout(8000) });
    if (h.ok) {
      const j = await h.json();
      console.log(`LIVE after ${(i + 1) * 10}s: ${url}`, JSON.stringify(j).slice(0, 220));
      console.log(`OpenAPI: ${url}/openapi.json | MCP: ${url}/mcp`);
      process.exit(0);
    }
  } catch { }
  if (i % 3 === 0) console.log(`waiting for deploy/healthz... ${(i + 1) * 10}s`);
}
console.error(`Not healthy yet. Check ${url} and the Render dashboard (service ${service.id}).`);
process.exit(1);
