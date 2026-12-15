#!/usr/bin/env node
// Leak / sanitization scanner for Quant Graveyard.
// Scans compiled KB, raw content, public docs, growth/listing assets and README.
// Exits 1 on error-level findings. Warnings should be reviewed by a human.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ERROR_PATTERNS = [
  { name: "live strategy: plan_a_dip", re: /plan[_\s-]?a[_\s-]?dip/gi },
  { name: "live strategy: one_pot", re: /one[_\s-]?pot/gi },
  { name: "internal strategy: SK28", re: /\bSK[-_ ]?28\b/gi },
  { name: "internal strategy: S1_BO", re: /\bS1[_-]?BO\b/gi },
  { name: "internal strategy: A half+1", re: /\bA[_\s-]?half\s*\+?\s*1\b/gi },
  { name: "firm account: Velotrade", re: /\bVelotrade\b/gi },
  { name: "firm/account: Velo", re: /\bVelo\b/g },
  { name: "WorldQuant alpha", re: /\bWorldQuant\b/gi },
  { name: "HO EIA live candidate", re: /\bHO\s*EIA\b/gi },
  { name: "MGC NFP live candidate", re: /\bMGC\s*NFP\b/gi },
  { name: "calendar leg day15", re: /\bday[\s-]?15\b/gi },
  { name: "calendar leg day24", re: /\bday[\s-]?24\b/gi },
  { name: "beta-pool top8 selection", re: /\btop[\s-]?8\b/gi },
  { name: "secret-looking key", re: /\b(?:sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g },
  { name: "API key env", re: /\b(?:OPENAI_API_KEY|ANTHROPIC_API_KEY|DATABENTO_API_KEY|CDP_API_KEY|PRIVATE_KEY)\b/g },
  { name: "email address", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
];

// Owner-specific patterns (account ids, private alpha ids, names) live in a
// gitignored file so they are never published in the public repo. Example:
//   [{ "name": "account number", "re": "\\b(?:12345678|87654321)\\b" }]
const PRIVATE_PATTERNS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "private-patterns.json");
let privateCount = 0;
try {
  if (fs.existsSync(PRIVATE_PATTERNS_FILE)) {
    const extra = JSON.parse(fs.readFileSync(PRIVATE_PATTERNS_FILE, "utf8"));
    if (Array.isArray(extra)) {
      for (const p of extra) {
        if (p && typeof p.name === "string" && typeof p.re === "string") {
          ERROR_PATTERNS.push({ name: p.name, re: new RegExp(p.re, "gi") });
          privateCount++;
        }
      }
    }
  }
} catch (e) {
  console.warn(`[leak-scan] could not load private patterns: ${e.message}`);
}

const WARN_PATTERNS = [
  { name: "calendar day2", re: /\bday[\s-]?2\b/gi },
  { name: "eight-digit account-like number", re: /\b2\d{7}\b/g },
  { name: "IPv4-like string", re: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g },
  { name: "local user path", re: /C:\\Users\\|OneDrive|deepseek-harness/gi },
  // MGC/MES/MNQ/NQ are public CME symbols and may legitimately appear in scope/examples.
  { name: "internal code name", re: /\b(?:SK28|plan_a|one_pot|prop_bot_v2|pool_next_signal|calendar_forward)\b/gi },
  { name: "absolute-price/live signal detail", re: /\b(?:signal\.json|prop_bot_v2|calendar_forward|pool_next_signal)\b/g },
];

const EXCLUDE_DIRS = new Set(["node_modules", "dist", ".git", "qa", "ARCHIVED", "__pycache__"]);
const EXCLUDE_FILES = new Set(["SPEC.md", "leak-scan.mjs", "kb.json"]); // kb.json handled separately; SPEC lists banned terms by design

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const targets = [];
const contentDir = path.join(ROOT, "content");
for (const sub of ["cards", "guides", "templates"]) {
  const d = path.join(contentDir, sub);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".json"))) targets.push(path.join(d, f));
}
for (const p of [
  path.join(ROOT, "content", "kb.json"),
  path.join(ROOT, "content", "public-sample.json"),
  path.join(ROOT, "README.md"),
  path.join(ROOT, "README.zh.md"),
  path.join(ROOT, "docs"),
  path.join(ROOT, "public"),
  path.join(ROOT, "growth"),
  path.join(ROOT, "listing"),
]) {
  if (!fs.existsSync(p)) continue;
  const st = fs.statSync(p);
  if (st.isDirectory()) walk(p, targets);
  else targets.push(p);
}

// de-dup
const files = Array.from(new Set(targets)).filter((p) => {
  const base = path.basename(p);
  if (EXCLUDE_FILES.has(base)) return false;
  if (base.endsWith(".mjs") && p.includes(`${path.sep}scripts${path.sep}`)) return false;
  if (base.endsWith(".png") || base.endsWith(".jpg") || base.endsWith(".svg") || base.endsWith(".ico")) return false;
  return true;
});

const errors = [];
const warnings = [];
let scanned = 0;
for (const f of files) {
  let text;
  try {
    text = fs.readFileSync(f, "utf8");
  } catch {
    continue;
  }
  scanned++;
  const rel = path.relative(ROOT, f);
  for (const pat of ERROR_PATTERNS) {
    const m = text.match(pat.re);
    if (m) {
      const uniq = Array.from(new Set(m)).slice(0, 5);
      errors.push(`${rel}: ${pat.name} => ${uniq.join(", ")}`);
    }
  }
  for (const pat of WARN_PATTERNS) {
    const m = text.match(pat.re);
    if (m) {
      const uniq = Array.from(new Set(m)).slice(0, 5);
      warnings.push(`${rel}: ${pat.name} => ${uniq.join(", ")}`);
    }
  }
}

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}) — review:`);
  for (const w of warnings) console.log("  ! " + w);
}
if (errors.length) {
  console.error(`\nLEAK ERRORS (${errors.length}) — fix before publishing:`);
  for (const e of errors) console.error("  x " + e);
  process.exit(1);
}
console.log(`\n[leak-scan] PASS — scanned ${scanned} file(s), no error-level leaks. Warnings: ${warnings.length}`);
