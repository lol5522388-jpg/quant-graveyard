import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type {
  AnyItem,
  Card,
  Guide,
  KB,
  SearchHit,
  SearchOptions,
  Template,
} from "./types.js";
import { buildIndex, priorArtRank, searchIndex, summarizeHit, type SearchIndex } from "./search.js";
import { auditPlan, type AuditResult } from "./audit.js";
import { CORE_READING, PRICES, PRODUCT } from "./product.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PRODUCT_ROOT = path.resolve(HERE, "..");

export function kbPath(): string {
  return process.env.KB_PATH ? path.resolve(process.env.KB_PATH) : path.join(PRODUCT_ROOT, "content", "kb.json");
}

export interface LoadedKB {
  kb: KB;
  index: SearchIndex;
}

let cached: LoadedKB | null = null;
let cachedMtime = 0;

function demoKBFromSample(samplePath: string): KB {
  const sample = JSON.parse(fs.readFileSync(samplePath, "utf8"));
  const cards: Card[] = sample.card ? [sample.card] : [];
  const guides: Guide[] = sample.guide ? [sample.guide] : [];
  const templates: Template[] = sample.template ? [sample.template] : [];
  const categories: Record<string, number> = {};
  for (const c of cards) categories[c.category || "uncategorized"] = (categories[c.category || "uncategorized"] || 0) + 1;
  return {
    meta: {
      ...(sample.meta || {}),
      name: PRODUCT.name,
      version: PRODUCT.version,
      generated: sample.meta?.generated || new Date().toISOString().slice(0, 10),
      description: sample.meta?.description || PRODUCT.description,
      landing: sample.meta?.landing || "",
      exclusions: sample.meta?.exclusions || PRODUCT.exclusions,
      disclaimer: sample.meta?.disclaimer || PRODUCT.disclaimer,
      content_license: sample.meta?.content_license || PRODUCT.license_content,
      collections: { cards: cards.length, guides: guides.length, templates: templates.length, categories },
      sample_ids: { card: cards[0]?.id || "", guide: guides[0]?.id || "", template: templates[0]?.id || "" },
      demo: true,
    },
    cards,
    guides,
    templates,
    aliases: {},
  };
}

export function loadKB(force = false): LoadedKB {
  const p = kbPath();
  let stat: fs.Stats;
  try {
    stat = fs.statSync(p);
  } catch {
    // 1) Secret env var (base64) — used on hosts where the full KB is injected at runtime.
    if (process.env.KB_JSON_B64) {
      const kb = JSON.parse(Buffer.from(process.env.KB_JSON_B64, "base64").toString("utf8")) as KB;
      if (!kb || !Array.isArray(kb.cards)) throw new Error("Invalid KB_JSON_B64: missing cards array");
      const index = buildIndex(kb);
      cached = { kb, index };
      cachedMtime = Date.now();
      return cached;
    }
    // 2) Free sample fallback for public/demo clones.
    const samplePath = path.join(PRODUCT_ROOT, "content", "public-sample.json");
    if (fs.existsSync(samplePath)) {
      const kb = demoKBFromSample(samplePath);
      const index = buildIndex(kb);
      cached = { kb, index };
      cachedMtime = fs.statSync(samplePath).mtimeMs;
      return cached;
    }
    throw new Error(
      `Knowledge base not found at ${p}. Run "npm run kb:compile" first (or set KB_PATH / KB_JSON_B64).`,
    );
  }
  if (!force && cached && cachedMtime === stat.mtimeMs) return cached;

  const raw = fs.readFileSync(p, "utf8");
  const kb = JSON.parse(raw) as KB;
  if (!kb || !Array.isArray(kb.cards)) throw new Error("Invalid kb.json: missing cards array");
  const index = buildIndex(kb);
  cached = { kb, index };
  cachedMtime = stat.mtimeMs;
  return cached;
}

export function resetKBCache(): void {
  cached = null;
  cachedMtime = 0;
}

export function allItems(kb: KB): AnyItem[] {
  return [...kb.cards, ...kb.guides, ...kb.templates];
}

export function getCard(kb: KB, id: string): Card | undefined {
  return kb.cards.find((c) => c.id === id);
}
export function getGuide(kb: KB, id: string): Guide | undefined {
  return kb.guides.find((c) => c.id === id);
}
export function getTemplate(kb: KB, id: string): Template | undefined {
  return kb.templates.find((c) => c.id === id);
}

export function doSearch(query: string, opts: SearchOptions = {}): {
  query: string;
  count: number;
  hits: Array<Record<string, unknown>>;
  note: string;
} {
  const { kb, index } = loadKB();
  const limit = Math.max(1, Math.min(opts.limit ?? 6, 10));
  const hits = searchIndex(index, query, { ...opts, limit });
  const cards = hits.filter((h) => h.item.type === "failure");
  const others = hits.filter((h) => h.item.type !== "failure");
  const ordered = [...cards, ...others].slice(0, limit);
  void kb;
  return {
    query,
    count: ordered.length,
    hits: ordered.map((h) => summarizeHit(h, true)),
    note: "Full failure cards include evidence, why_it_failed, lessons and what_to_test_instead. For a natural-language idea, prior_art_check ($0.03) adds verdict, death reasons and a next-experiment spec.",
  };
}

export function doPreview(query: string, limit = 3): Record<string, unknown> {
  const { index } = loadKB();
  const q = (query ?? "").trim();
  if (!q) return { query: "", results: [], hint: "Pass ?q=<your trading idea>." };
  const hits = searchIndex(index, q, { limit: Math.max(1, Math.min(limit, 5)) });
  return {
    query: q,
    free_preview: true,
    results: hits.map((h) => {
      const it = h.item;
      return {
        id: it.id,
        type: it.type,
        title: it.title,
        category: it.category,
        ...(it.type === "failure" ? { verdict: it.verdict } : {}),
        one_liner: it.one_liner,
        relevance: Number(h.coverage.toFixed(2)),
        matched_terms: h.matchedTerms,
      };
    }),
    hint:
      "Preview returns titles + one-line verdicts only. Pay $0.01 for search, $0.01 for one full card, or $0.03 for prior_art_check (verdict + evidence + next experiment).",
    next: {
      prior_art_check: "POST /api/v1/prior-art ($0.03)",
      search: "GET /api/v1/search?q=... ($0.01)",
      audit: "POST /api/v1/audit ($0.03)",
    },
  };
}

export function doSample(): Record<string, unknown> {
  const { kb } = loadKB();
  const card =
    getCard(kb, kb.meta.sample_ids?.card ?? "") ??
    kb.cards[0];
  const guide = getGuide(kb, kb.meta.sample_ids?.guide ?? "") ?? kb.guides[0];
  const template = getTemplate(kb, kb.meta.sample_ids?.template ?? "") ?? kb.templates[0];
  return {
    note: "One full sample card + previews. This is the same shape you get from every paid call.",
    card,
    guide: guide
      ? {
          id: guide.id,
          title: guide.title,
          one_liner: guide.one_liner,
          tldr: guide.tldr,
          estimated_minutes: guide.estimated_minutes,
          excerpt: guide.content.slice(0, 1400) + (guide.content.length > 1400 ? "\n\n…[paid playbook continues]" : ""),
          full_content_hint: `GET /api/v1/guides/${guide.id} ($0.02) or get_playbook("${guide.id}")`,
        }
      : null,
    template: template
      ? {
          id: template.id,
          title: template.title,
          one_liner: template.one_liner,
          description: template.description,
          content: template.content,
        }
      : null,
    disclaimer: PRODUCT.disclaimer,
  };
}

export interface PriorArtMatch {
  id: string;
  title: string;
  verdict: string;
  category: string;
  one_liner: string;
  score: number;
  relevance: number;
  basis: "direct" | "topic";
  matched_terms: string[];
  evidence: Array<{ label: string; value: string }>;
  why_it_failed: string[];
  what_to_test_instead: string[];
}

export interface PriorArtResult {
  idea: string;
  market?: string;
  timeframe?: string;
  verdict:
    | "likely_already_tested_negative"
    | "tested_with_mixed_evidence"
    | "adjacent_prior_art"
    | "no_direct_match";
  summary: string;
  confidence: "high" | "medium" | "low";
  matches: PriorArtMatch[];
  further_reading: Array<{ id: string; title: string; one_liner: string; score: number }>;
  death_reasons: string[];
  what_to_do_instead: string[];
  next_experiment: {
    pre_registration_template: string;
    read_first: string[];
    minimum_data: string;
    suggested_gate: string;
    cheapest_falsifiable_test: string;
  };
  quick_audit: {
    verdict: string;
    risk_score: number;
    top_findings: Array<{ severity: string; title: string; fix: string }>;
  };
  recommended_reading: string[];
  caveat: string;
  disclaimer: string;
}

function dedupe(items: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of items) {
    const k = x.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(x.trim());
    if (out.length >= max) break;
  }
  return out;
}

export function doPriorArt(ideaRaw: string, market?: string, timeframe?: string): PriorArtResult {
  const { index } = loadKB();
  const idea = String(ideaRaw ?? "").trim();
  const query = [idea, market ?? "", timeframe ?? ""].join(" ").trim();
  const ranked = query.length >= 2 ? priorArtRank(index, query, 20) : [];
  const failureRanked = ranked.filter((r) => r.hit.item.type === "failure");
  const guideRanked = ranked.filter((r) => r.hit.item.type === "guide");
  const directFailures = failureRanked.filter((r) => r.conceptCoreCoverage >= 0.34);
  const topicFailures = failureRanked.filter((r) => r.topicMatch >= 1);
  const direct = directFailures.length > 0;
  const selectedRanked = direct ? directFailures.slice(0, 5) : topicFailures.slice(0, 3);
  const top = selectedRanked[0];
  const topHit = top?.hit;
  const topConcept = top?.conceptCoreCoverage ?? 0;
  const topVerdict = topHit?.item.type === "failure" ? topHit.item.verdict : "";
  const topIsNegative = ["dead", "cost-wall", "not-recommended"].includes(topVerdict);

  let verdict: PriorArtResult["verdict"];
  if (selectedRanked.length === 0 && guideRanked.length === 0) {
    verdict = "no_direct_match";
  } else if (direct && topConcept >= 0.75 && topIsNegative) {
    verdict = "likely_already_tested_negative";
  } else if (direct) {
    verdict = "tested_with_mixed_evidence";
  } else if (selectedRanked.length > 0) {
    verdict = "tested_with_mixed_evidence";
  } else {
    verdict = "adjacent_prior_art";
  }

  const matches: PriorArtMatch[] = selectedRanked.map((r) => {
    const h = r.hit;
    const it = h.item as Card;
    return {
      id: it.id,
      title: it.title,
      verdict: it.verdict,
      category: it.category,
      one_liner: it.one_liner,
      score: Number(h.score.toFixed(3)),
      relevance: Number(
        (direct
          ? Math.max(0.7 * r.conceptCoreCoverage + 0.3 * r.conceptFullCoverage, 0.35)
          : 0.4 + 0.1 * r.topicMatch + 0.2 * r.coreCoverage
        ).toFixed(2),
      ),
      basis: direct ? "direct" : "topic",
      matched_terms: h.matchedTerms,
      evidence: it.evidence.slice(0, 3),
      why_it_failed: it.why_it_failed.slice(0, 3),
      what_to_test_instead: it.what_to_test_instead.slice(0, 2),
    };
  });

  const furtherReading = guideRanked.slice(0, 4).map((r) => ({
    id: r.hit.item.id,
    title: r.hit.item.title,
    one_liner: r.hit.item.one_liner,
    score: Number(r.hit.score.toFixed(3)),
  }));

  const relevantFailuresForNotes = selectedRanked.slice(0, 4);
  const deathReasons = dedupe(
    relevantFailuresForNotes.flatMap((r) => {
      const it = r.hit.item as Card;
      return [...it.why_it_failed, ...it.pitfalls];
    }),
    6,
  );
  const instead = dedupe(
    relevantFailuresForNotes.flatMap((r) => (r.hit.item as Card).what_to_test_instead),
    6,
  );

  const quick = auditPlan(idea, index);
  const topFindings = quick.findings
    .filter((f) => f.severity === "critical" || f.severity === "high" || f.severity === "medium")
    .slice(0, 4)
    .map((f) => ({ severity: f.severity, title: f.title, fix: f.fix }));

  const reading = dedupe(
    [...furtherReading.map((g) => g.id), ...CORE_READING],
    6,
  );

  let summary: string;
  let confidence: PriorArtResult["confidence"];
  if (verdict === "likely_already_tested_negative") {
    summary = `Close prior art exists and was negative: "${topHit?.item.title}" (${(topHit?.item as Card).verdict}). Read the evidence before spending weeks on it.`;
    confidence = topConcept >= 0.65 ? "high" : "medium";
  } else if (verdict === "tested_with_mixed_evidence") {
    summary = direct
      ? `Related prior art exists: "${topHit?.item.title}" (${topVerdict}). Treat it as prior evidence for the family/closest match, not a verdict on your exact setup — and not an edge.`
      : `No exact match, but family-level prior art is relevant: "${topHit?.item.title}" (${topVerdict}). Treat it as prior evidence for the family, not a verdict on your exact setup — and not an edge.`;
    confidence = "medium";
  } else if (verdict === "adjacent_prior_art") {
    summary = selectedRanked.length
      ? `No direct match for this exact idea, but adjacent lessons apply. The most relevant card is "${(selectedRanked[0].hit.item as Card).title}" (${(selectedRanked[0].hit.item as Card).verdict}); also read the playbook${guideRanked[0] ? ` "${guideRanked[0].hit.item.title}"` : ""}.`
      : `No direct failure card matches this exact idea; start with the playbook${guideRanked[0] ? ` "${guideRanked[0].hit.item.title}"` : ""} and run the minimum experiment.`;
    confidence = "low";
  } else {
    summary = "No direct prior-art match in this dataset. That does not mean the idea is novel or has an edge — run the minimum test and audit it first.";
    confidence = "low";
  }

  return {
    idea,
    market: market || undefined,
    timeframe: timeframe || undefined,
    verdict,
    summary,
    confidence,
    matches,
    further_reading: furtherReading,
    death_reasons: deathReasons,
    what_to_do_instead: instead,
    next_experiment: {
      pre_registration_template: "pre-registration",
      read_first: ["validation-protocol", "look-ahead-audit", "cost-and-capacity"],
      minimum_data:
        "Point-in-time data with a realistic cost model (commission + spread + slippage), at least 2 independent years including a different regime, and an untouched OOS period.",
      suggested_gate:
        "Pre-register; OOS net expectancy > 0 after 2x realistic round-trip cost; n >= 200 trades; permutation/DSR or PBO; average trade >= 2-3x cost; paper/forward 30-60 days.",
      cheapest_falsifiable_test:
        "One market, one timeframe, fixed rules, prior-bar information only, train/test split by time, and a written kill criterion. If the cheapest version fails, do not tune it.",
    },
    quick_audit: {
      verdict: quick.verdict,
      risk_score: quick.risk_score,
      top_findings: topFindings,
    },
    recommended_reading: reading,
    caveat:
      "Based on the author's closed research on 2019-2026 CME futures, crypto and ETF data; your exact setup, data and costs may differ. This is prior art, not a verdict on your implementation and not financial advice.",
    disclaimer: PRODUCT.disclaimer,
  };
}

export function doAudit(plan: string): AuditResult {
  const { index } = loadKB();
  return auditPlan(plan, index);
}

export interface BundleResult {
  meta: KB["meta"];
  cards: Card[];
  guides: Guide[];
  templates: Template[];
  license: string;
  attribution: string;
  disclaimer: string;
}

export function doBundle(): BundleResult {
  const { kb } = loadKB();
  return {
    meta: kb.meta,
    cards: kb.cards,
    guides: kb.guides,
    templates: kb.templates,
    license: PRODUCT.license_content,
    attribution: PRODUCT.attribution,
    disclaimer: PRODUCT.disclaimer,
  };
}

export function cardIndex(): Array<Record<string, unknown>> {
  const { kb } = loadKB();
  return kb.cards.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    verdict: c.verdict,
    one_liner: c.one_liner,
    tags: c.tags,
    price: "$0.01",
  }));
}

export function guideIndex(): Array<Record<string, unknown>> {
  const { kb } = loadKB();
  return kb.guides.map((g) => ({
    id: g.id,
    title: g.title,
    category: g.category,
    one_liner: g.one_liner,
    estimated_minutes: g.estimated_minutes,
    price: "$0.02",
  }));
}

export function templateIndex(): Array<Record<string, unknown>> {
  const { kb } = loadKB();
  return kb.templates.map((t) => ({
    id: t.id,
    title: t.title,
    category: t.category,
    one_liner: t.one_liner,
    price: "$0.01",
  }));
}

export const PRICE_TABLE = {
  ...PRICES,
  currency: "USDC",
  network: process.env.PAYMENT_NETWORK || "eip155:8453",
  note: "Prices are per call, in USDC on Base, paid via x402. The bundle is one payment for the full dataset.",
};
