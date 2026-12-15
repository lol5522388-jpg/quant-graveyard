import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KB = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "kb.json"), "utf8"));
const DEMO = !!KB.meta?.demo;

test("KB validates (schema, ids, related refs, counts)", () => {
  const out = execFileSync(process.execPath, ["scripts/validate-kb.mjs"], { cwd: ROOT, encoding: "utf8" });
  assert.match(out, /\[validate-kb\] PASS/);
  assert.match(out, DEMO ? /1 cards, 1 guides, 1 templates/ : /30 cards, 11 guides, 7 templates/);
});

test("leak scan passes (no live strategies / PII / secrets)", () => {
  const out = execFileSync(process.execPath, ["scripts/leak-scan.mjs"], { cwd: ROOT, encoding: "utf8" });
  assert.match(out, /\[leak-scan\] PASS/);
});
