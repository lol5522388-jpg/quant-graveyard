import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function runScript(script, timeout = 180000) {
  const res = spawnSync(process.execPath, [script], {
    cwd: ROOT,
    encoding: "utf8",
    timeout,
    env: { ...process.env, NODE_OPTIONS: "" },
  });
  if (res.status !== 0) {
    console.error(`\n--- ${script} stdout (tail) ---\n${(res.stdout || "").slice(-4000)}`);
    console.error(`\n--- ${script} stderr (tail) ---\n${(res.stderr || "").slice(-2000)}`);
  }
  return res;
}

test("x402 HTTP end-to-end: 402 → client pays → 200 + receipt", () => {
  const res = runScript("scripts/x402-smoke.mjs");
  assert.equal(res.status, 0);
  assert.match(res.stdout, /All x402 HTTP checks passed/);
});

test("x402 MCP end-to-end: Streamable HTTP + legacy SSE, free + paid tools", () => {
  const res = runScript("scripts/mcp-smoke.mjs");
  assert.equal(res.status, 0);
  assert.match(res.stdout, /All x402 MCP checks passed/);
});

test("stdio bridge end-to-end: standard MCP client → bridge → paid HTTP API", () => {
  const res = runScript("scripts/bridge-smoke.mjs");
  assert.equal(res.status, 0);
  assert.match(res.stdout, /All stdio bridge checks passed/);
});
