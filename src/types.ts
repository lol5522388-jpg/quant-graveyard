// Shared types for Quant Graveyard.
// Content schema is documented in SPEC.md §4.

export type Verdict =
  | "dead"
  | "cost-wall"
  | "weak"
  | "regime-dependent"
  | "insufficient-data"
  | "not-recommended";

export interface EvidenceBullet {
  label: string;
  value: string;
}

export interface Card {
  id: string;
  type: "failure";
  title: string;
  category: string;
  verdict: Verdict;
  one_liner: string;
  hypothesis: string;
  scope: Record<string, string>;
  evidence: EvidenceBullet[];
  sample?: Record<string, unknown>;
  cost_model?: string;
  why_it_failed: string[];
  lessons: string[];
  what_to_test_instead: string[];
  pitfalls: string[];
  tags: string[];
  source: string;
  evidence_tier?: string;
  confidence: string;
  last_verified: string;
  ai_hint: string;
}

export interface Guide {
  id: string;
  type: "guide";
  title: string;
  category: string;
  one_liner: string;
  tldr: string[];
  estimated_minutes?: number;
  content: string;
  checklist: string[];
  ai_hint: string;
  tags: string[];
  related?: string[];
  source: string;
  evidence_tier?: string;
  confidence: string;
  last_verified: string;
}

export interface Template {
  id: string;
  type: "template";
  title: string;
  category: string;
  one_liner: string;
  description: string;
  content: string;
  variables?: string[];
  ai_hint: string;
  tags: string[];
  related?: string[];
  source: string;
  last_verified: string;
}

export interface KBCollections {
  cards: number;
  guides: number;
  templates: number;
  categories: Record<string, number>;
}

export interface KBMeta {
  name: string;
  version: string;
  generated: string;
  description: string;
  landing: string;
  exclusions: string;
  disclaimer: string;
  content_license: string;
  collections: KBCollections;
  sample_ids: { card: string; guide: string; template: string };
  demo?: boolean;
}

export interface KB {
  meta: KBMeta;
  cards: Card[];
  guides: Guide[];
  templates: Template[];
  aliases: Record<string, string[]>;
}

export type AnyItem = Card | Guide | Template;

export interface SearchHit<T extends AnyItem = AnyItem> {
  item: T;
  score: number;
  coverage: number;
  matchedTerms: string[];
}

export interface SearchOptions {
  limit?: number;
  category?: string;
  verdict?: string;
  types?: Array<"failure" | "guide" | "template">;
}
