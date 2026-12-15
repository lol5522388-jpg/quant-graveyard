#!/usr/bin/env node
// Validate compiled KB and raw content files.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KB_PATH = path.join(ROOT, "content", "kb.json");

const VERDICTS = new Set(["dead", "cost-wall", "weak", "regime-dependent", "insufficient-data", "not-recommended"]);
const CATEGORIES = new Set([
  "intraday-patterns",
  "trend-following",
  "mean-reversion",
  "breakout",
  "macro",
  "positioning",
  "crypto",
  "options",
  "equities",
  "small-markets",
  "microstructure",
  "machine-learning",
  "execution",
  "costs",
  "data",
  "prop-firm",
  "risk",
  "methodology",
  "practitioner",
]);

const errors = [];
const warnings = [];

function req(obj, fields, ctx) {
  for (const f of fields) {
    const v = obj[f];
    if (v === undefined || v === null || (typeof v === "string" && !v.trim())) {
      errors.push(`${ctx}: missing required field "${f}"`);
    }
  }
}

function isStrArray(v) {
  return Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string" && x.trim());
}

if (!fs.existsSync(KB_PATH)) {
  console.error(`kb.json not found at ${KB_PATH}. Run npm run kb:compile first.`);
  process.exit(1);
}
const kb = JSON.parse(fs.readFileSync(KB_PATH, "utf8"));
const demo = !!kb.meta?.demo;

const ids = new Set();
function uniq(id, ctx) {
  if (ids.has(id)) errors.push(`${ctx}: duplicate id "${id}"`);
  ids.add(id);
}

const cards = kb.cards || [];
const guides = kb.guides || [];
const templates = kb.templates || [];
const allIds = new Set([...cards.map((c) => c.id), ...guides.map((c) => c.id), ...templates.map((c) => c.id)]);

for (const c of cards) {
  const ctx = `card/${c.id}`;
  uniq(c.id, ctx);
  req(c, ["title", "category", "verdict", "one_liner", "hypothesis", "scope", "evidence", "why_it_failed", "lessons", "what_to_test_instead", "pitfalls", "tags", "source", "confidence", "last_verified", "ai_hint"], ctx);
  if (c.type !== "failure") errors.push(`${ctx}: type must be "failure"`);
  if (!VERDICTS.has(c.verdict)) errors.push(`${ctx}: invalid verdict "${c.verdict}"`);
  if (!CATEGORIES.has(c.category)) warnings.push(`${ctx}: uncommon category "${c.category}"`);
  if (!Array.isArray(c.evidence) || c.evidence.length < 2) errors.push(`${ctx}: need >= 2 evidence bullets`);
  for (const [i, e] of (c.evidence || []).entries()) {
    if (!e || typeof e.label !== "string" || typeof e.value !== "string" || !e.label || !e.value) errors.push(`${ctx}: evidence[${i}] needs {label,value}`);
  }
  if (!isStrArray(c.why_it_failed)) errors.push(`${ctx}: why_it_failed must be non-empty string[]`);
  if (!isStrArray(c.lessons)) errors.push(`${ctx}: lessons must be non-empty string[]`);
  if (!isStrArray(c.what_to_test_instead)) errors.push(`${ctx}: what_to_test_instead must be non-empty string[]`);
  if (!isStrArray(c.pitfalls)) errors.push(`${ctx}: pitfalls must be non-empty string[]`);
  if (!isStrArray(c.tags)) errors.push(`${ctx}: tags must be non-empty string[]`);
  if (typeof c.one_liner !== "string" || c.one_liner.length < 30) warnings.push(`${ctx}: one_liner shorter than 30 chars`);
  if (typeof c.ai_hint !== "string" || c.ai_hint.length < 20) warnings.push(`${ctx}: ai_hint shorter than 20 chars`);
  if (c.one_liner && c.one_liner.length > 400) warnings.push(`${ctx}: one_liner > 400 chars`);
  if (c.id.startsWith("_")) errors.push(`${ctx}: internal id leaked`);
}

for (const g of guides) {
  const ctx = `guide/${g.id}`;
  uniq(g.id, ctx);
  req(g, ["title", "category", "one_liner", "tldr", "content", "checklist", "ai_hint", "tags", "source", "confidence", "last_verified"], ctx);
  if (g.type !== "guide") errors.push(`${ctx}: type must be "guide"`);
  if (!isStrArray(g.tldr) || g.tldr.length < 2) errors.push(`${ctx}: tldr needs >= 2 items`);
  if (!isStrArray(g.checklist) || g.checklist.length < 4) errors.push(`${ctx}: checklist needs >= 4 items`);
  if (typeof g.content !== "string" || g.content.length < 1200) errors.push(`${ctx}: content too short (${(g.content || "").length} chars; need >= 1200)`);
  if (!isStrArray(g.tags)) errors.push(`${ctx}: tags must be non-empty string[]`);
  if (g.related && !Array.isArray(g.related)) errors.push(`${ctx}: related must be array`);
}

for (const t of templates) {
  const ctx = `template/${t.id}`;
  uniq(t.id, ctx);
  req(t, ["title", "category", "one_liner", "description", "content", "ai_hint", "tags", "source", "last_verified"], ctx);
  if (t.type !== "template") errors.push(`${ctx}: type must be "template"`);
  if (typeof t.content !== "string" || t.content.length < 200) errors.push(`${ctx}: content too short (${(t.content || "").length} chars; need >= 200)`);
  if (!isStrArray(t.tags)) errors.push(`${ctx}: tags must be non-empty string[]`);
}

// related references must exist
for (const item of [...guides, ...templates, ...cards]) {
  if (!Array.isArray(item.related)) continue;
  for (const r of item.related) {
    if (!allIds.has(r)) {
      if (demo) warnings.push(`${item.type}/${item.id}: related id "${r}" not in demo KB`);
      else errors.push(`${item.type}/${item.id}: related id "${r}" not found`);
    }
  }
}

// meta + counts
const meta = kb.meta || {};
if (!meta.name || !meta.version) errors.push("meta: missing name/version");
const counts = meta.collections || {};
if (counts.cards !== cards.length) errors.push(`meta.collections.cards=${counts.cards} != ${cards.length}`);
if (counts.guides !== guides.length) errors.push(`meta.collections.guides=${counts.guides} != ${guides.length}`);
if (counts.templates !== templates.length) errors.push(`meta.collections.templates=${counts.templates} != ${templates.length}`);

// minimum coverage
if (demo) {
  if (cards.length < 1) errors.push("demo KB needs >= 1 card");
  if (guides.length < 1) errors.push("demo KB needs >= 1 guide");
  if (templates.length < 1) errors.push("demo KB needs >= 1 template");
} else {
  if (cards.length < 30) errors.push(`need >= 30 cards, found ${cards.length}`);
  if (guides.length < 10) errors.push(`need >= 10 guides, found ${guides.length}`);
  if (templates.length < 7) errors.push(`need >= 7 templates, found ${templates.length}`);
}

// sample ids exist
const sid = meta.sample_ids || {};
if (!allIds.has(sid.card)) errors.push(`meta.sample_ids.card "${sid.card}" not found`);
if (!allIds.has(sid.guide)) errors.push(`meta.sample_ids.guide "${sid.guide}" not found`);
if (!allIds.has(sid.template)) errors.push(`meta.sample_ids.template "${sid.template}" not found`);

// internal fields must not be published
for (const it of [...cards, ...guides, ...templates]) {
  for (const k of Object.keys(it)) {
    if (k.startsWith("_")) errors.push(`${it.type}/${it.id}: internal field "${k}" leaked into kb.json`);
  }
}

// raw content: ensure no _source_files remain in compiled and raw JSON parses
for (const dir of ["cards", "guides", "templates"]) {
  const d = path.join(ROOT, "content", dir);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".json"))) {
    try {
      JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
    } catch (e) {
      errors.push(`${dir}/${f}: invalid JSON: ${e.message}`);
    }
  }
}

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log("  ! " + w);
}
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`);
  for (const e of errors) console.error("  x " + e);
  process.exit(1);
}
console.log(
  `\n[validate-kb] ${demo ? "PASS (DEMO MODE — free sample only; set KB_PATH/private content for the full pack)" : "PASS"} — ${cards.length} cards, ${guides.length} guides, ${templates.length} templates; ${ids.size} unique ids`,
);
console.log("Card categories:", JSON.stringify(counts.categories || {}));
const verdicts = {};
for (const c of cards) verdicts[c.verdict] = (verdicts[c.verdict] || 0) + 1;
console.log("Verdicts:", JSON.stringify(verdicts));
