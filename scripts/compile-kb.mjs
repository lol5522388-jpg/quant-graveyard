#!/usr/bin/env node
// Compile content/{cards,guides,templates}/*.json into content/kb.json.
// Strips internal fields (anything starting with "_"), validates lightly, writes meta.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content");
const OUT = path.join(CONTENT, "kb.json");
const SAMPLE_OUT = path.join(CONTENT, "public-sample.json");

const PRODUCT = {
  name: "Quant Graveyard",
  version: "1.0.0",
  description:
    "The prior-art layer for AI quant agents: 30 documented quant dead ends, 11 playbooks and 7 templates — what was tested, why it failed, and how to test the next idea without repeating the traps.",
  landing: "https://quant-graveyard.example (set PUBLIC_BASE_URL at deploy)",
  exclusions:
    "Live and forward-tested strategies are deliberately excluded, including their rules, parameters, markets, sizing, signals, portfolio weights and current performance. This dataset contains closed/negative research results, methodology, public practitioner facts, public prop-firm rules and data-source notes only.",
  disclaimer:
    "Research and educational content only. Not financial advice, not a recommendation to trade, and not a guarantee of results. Past backtests do not predict future returns. Prop-firm rules change — verify with each firm. You are responsible for your own decisions.",
  content_license:
    "Commercial use via the Quant Graveyard API is permitted. Resale or redistribution of the raw dataset is not permitted. Code is MIT-licensed.",
};

function readDir(dir, type) {
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .sort();
  const items = [];
  for (const f of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    const id = raw.id || f.replace(/\.json$/, "");
    if (raw.id && raw.id !== f.replace(/\.json$/, "")) {
      console.warn(`[warn] ${type}/${f}: id "${raw.id}" does not match filename`);
    }
    if (raw.type && raw.type !== type) {
      console.warn(`[warn] ${type}/${f}: type "${raw.type}" does not match folder`);
    }
    const clean = {};
    for (const [k, v] of Object.entries(raw)) {
      if (k.startsWith("_")) continue; // internal fields are never published
      clean[k] = v;
    }
    clean.id = id;
    clean.type = type;
    items.push(clean);
  }
  return items;
}

const cards = readDir(path.join(CONTENT, "cards"), "failure");
const guides = readDir(path.join(CONTENT, "guides"), "guide");
const templates = readDir(path.join(CONTENT, "templates"), "template");

// Public/demo clone: no private content pack present -> build a small KB from
// content/public-sample.json so the app and tests can still run.
if (cards.length === 0 && guides.length === 0 && templates.length === 0) {
  const samplePath = path.join(CONTENT, "public-sample.json");
  if (fs.existsSync(samplePath)) {
    const sample = JSON.parse(fs.readFileSync(samplePath, "utf8"));
    const demo = {
      meta: {
        ...PRODUCT,
        generated: new Date().toISOString().slice(0, 10),
        collections: {
          cards: sample.card ? 1 : 0,
          guides: sample.guide ? 1 : 0,
          templates: sample.template ? 1 : 0,
          categories: sample.card ? { [sample.card.category]: 1 } : {},
        },
        sample_ids: {
          card: sample.card?.id || "",
          guide: sample.guide?.id || "",
          template: sample.template?.id || "",
        },
        demo: true,
      },
      cards: sample.card ? [sample.card] : [],
      guides: sample.guide ? [sample.guide] : [],
      templates: sample.template ? [sample.template] : [],
      aliases: {},
    };
    fs.writeFileSync(OUT, JSON.stringify(demo, null, 2) + "\n");
    console.log(
      `[compile-kb] DEMO MODE: no private content pack found; built demo KB from content/public-sample.json (${demo.cards.length} card, ${demo.guides.length} guide, ${demo.templates.length} template).`,
    );
    process.exit(0);
  }
}

let aliases = {};
try {
  aliases = JSON.parse(fs.readFileSync(path.join(CONTENT, "aliases.json"), "utf8"));
} catch {
  aliases = {};
}
if (aliases.map && typeof aliases.map === "object") aliases = aliases.map;

const categories = {};
for (const c of cards) {
  const cat = c.category || "uncategorized";
  categories[cat] = (categories[cat] || 0) + 1;
}

const meta = {
  name: PRODUCT.name,
  version: PRODUCT.version,
  generated: new Date().toISOString().slice(0, 10),
  description: PRODUCT.description,
  landing: PRODUCT.landing,
  exclusions: PRODUCT.exclusions,
  disclaimer: PRODUCT.disclaimer,
  content_license: PRODUCT.content_license,
  collections: {
    cards: cards.length,
    guides: guides.length,
    templates: templates.length,
    categories,
  },
  sample_ids: {
    card: cards.find((c) => c.id === "intraday-orb-pdh-1344")?.id || cards[0]?.id || "",
    guide: guides.find((c) => c.id === "look-ahead-audit")?.id || guides[0]?.id || "",
    template: templates.find((c) => c.id === "pre-registration")?.id || templates[0]?.id || "",
  },
};

const kb = { meta, cards, guides, templates, aliases };

fs.writeFileSync(OUT, JSON.stringify(kb, null, 2) + "\n");
console.log(
  `[compile-kb] wrote ${path.relative(ROOT, OUT)}: ${cards.length} cards, ${guides.length} guides, ${templates.length} templates`,
);

// Public sample (safe to commit): one card + one guide excerpt + one template, plus metadata.
const sampleCard = cards.find((c) => c.id === meta.sample_ids.card) || cards[0] || null;
const sampleGuide = guides.find((c) => c.id === meta.sample_ids.guide) || guides[0] || null;
const sampleTemplate = templates.find((c) => c.id === meta.sample_ids.template) || templates[0] || null;
const sample = {
  meta: {
    name: meta.name,
    version: meta.version,
    generated: meta.generated,
    description: meta.description,
    exclusions: meta.exclusions,
    disclaimer: meta.disclaimer,
    content_license: meta.content_license,
    full_kb_note: "This is the free sample. The full dataset is available via the x402 API (see README).",
  },
  card: sampleCard,
  guide: sampleGuide
    ? { ...sampleGuide, content: sampleGuide.content.slice(0, 2500) }
    : null,
  template: sampleTemplate,
};
fs.writeFileSync(SAMPLE_OUT, JSON.stringify(sample, null, 2) + "\n");
console.log(`[compile-kb] wrote ${path.relative(ROOT, SAMPLE_OUT)}`);
