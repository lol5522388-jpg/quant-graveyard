import type {
  AnyItem,
  KB,
  SearchHit,
  SearchOptions,
} from "./types.js";

const STOPWORDS = new Set(
  (
    "a an and are as at be been being but by can could did do does doing for from had has have having he her here hers him his how i if in into is it its itself me more most my no nor not of off on once only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours " +
    "about above after again against all am any because before below between both down during each few further just once own same so than then there these those through under until up very was were"
  ).split(/\s+/),
);

function stripDiacritics(s: string): string {
  try {
    return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  } catch {
    return s;
  }
}

export function stem(t: string): string {
  let w = t;
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("es")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ation")) w = w.slice(0, -5) + "at";
  if (w.length > 5 && w.endsWith("tion")) w = w.slice(0, -4) + "t";
  if (w.length > 5 && w.endsWith("ity")) w = w.slice(0, -3);
  return w;
}

export function tokenize(text: string): string[] {
  if (!text) return [];
  const lowered = stripDiacritics(String(text).toLowerCase());
  const out: string[] = [];
  // Latin/number words. Hyphens/underscores/dots are separators so that
  // "opening-range", "trend-following" and "out-of-sample" tokenize cleanly.
  const latin = lowered.match(/[a-z0-9]+/g) ?? [];
  for (const raw of latin) {
    const cleaned = raw;
    if (cleaned.length < 2 || STOPWORDS.has(cleaned)) continue;
    out.push(stem(cleaned));
  }
  // CJK unigrams + bigrams (small queries only; our corpus is English)
  const cjk = lowered.match(/[\u4e00-\u9fff]+/g) ?? [];
  for (const seq of cjk) {
    for (let i = 0; i < seq.length; i++) {
      out.push(seq[i]);
      if (i + 1 < seq.length) out.push(seq.slice(i, i + 2));
    }
  }
  return out;
}

interface FieldText {
  text: string;
  weight: number;
}

function cardFields(c: AnyItem): FieldText[] {
  if (c.type === "failure") {
    return [
      { text: c.title, weight: 4 },
      { text: c.one_liner, weight: 2.5 },
      { text: c.tags.join(" "), weight: 2.5 },
      { text: c.category, weight: 2 },
      { text: c.hypothesis, weight: 1.5 },
      { text: c.evidence.map((e) => `${e.label} ${e.value}`).join(" "), weight: 1.5 },
      { text: c.why_it_failed.join(" "), weight: 1.2 },
      { text: c.lessons.join(" "), weight: 2 },
      { text: c.what_to_test_instead.join(" "), weight: 1.2 },
      { text: c.pitfalls.join(" "), weight: 1.2 },
      { text: c.ai_hint, weight: 1 },
      { text: c.verdict, weight: 1 },
      { text: c.cost_model ?? "", weight: 0.8 },
      { text: JSON.stringify(c.scope ?? {}), weight: 0.8 },
    ];
  }
  if (c.type === "guide") {
    return [
      { text: c.title, weight: 4 },
      { text: c.one_liner, weight: 2.5 },
      { text: c.tags.join(" "), weight: 2.5 },
      { text: c.category, weight: 2 },
      { text: c.tldr.join(" "), weight: 2 },
      { text: c.checklist.join(" "), weight: 1.5 },
      { text: c.content.slice(0, 20000), weight: 0.8 },
      { text: c.ai_hint, weight: 1 },
    ];
  }
  return [
    { text: c.title, weight: 4 },
    { text: c.one_liner, weight: 2.5 },
    { text: c.tags.join(" "), weight: 2.5 },
    { text: c.category, weight: 2 },
    { text: c.description, weight: 2 },
    { text: c.content.slice(0, 12000), weight: 0.8 },
    { text: c.ai_hint, weight: 1 },
  ];
}

export interface IndexedDoc {
  item: AnyItem;
  tf: Map<string, number>;
  len: number;
  titleTokens: Set<string>;
  coreTokens: Set<string>;
  textForPhrase: string;
}

export interface SearchIndex {
  docs: IndexedDoc[];
  df: Map<string, number>;
  avgdl: number;
  aliases: Record<string, string[]>;
}

const K1 = 1.2;
const B = 0.75;

export function buildIndex(kb: KB): SearchIndex {
  const all: AnyItem[] = [...kb.cards, ...kb.guides, ...kb.templates];
  const docs: IndexedDoc[] = [];
  const df = new Map<string, number>();
  let totalLen = 0;

  for (const item of all) {
    const fields = cardFields(item);
    const tf = new Map<string, number>();
    for (const f of fields) {
      for (const tok of tokenize(f.text)) {
        tf.set(tok, (tf.get(tok) ?? 0) + f.weight);
      }
    }
    let len = 0;
    for (const v of tf.values()) len += v;
    totalLen += len;
    for (const tok of tf.keys()) df.set(tok, (df.get(tok) ?? 0) + 1);
    const titleTokens = new Set(tokenize(item.title + " " + item.tags.join(" ")));
    const coreText =
      item.type === "failure"
        ? [item.title, item.one_liner, item.tags.join(" "), item.category, item.hypothesis, item.ai_hint].join(" ")
        : item.type === "guide"
          ? [item.title, item.one_liner, item.tags.join(" "), item.category, item.tldr.join(" "), item.ai_hint].join(" ")
          : [item.title, item.one_liner, item.tags.join(" "), item.category, item.description, item.ai_hint].join(" ");
    const coreTokens = new Set(tokenize(coreText));
    const textForPhrase = `${item.title} ${item.one_liner} ${item.tags.join(" ")} ${item.category}`.toLowerCase();
    docs.push({ item, tf, len, titleTokens, coreTokens, textForPhrase });
  }

  return {
    docs,
    df,
    avgdl: docs.length ? totalLen / docs.length : 1,
    aliases: kb.aliases ?? {},
  };
}

function expandQuery(query: string, aliases: Record<string, string[]>): {
  terms: Map<string, number>;
  original: string[];
  expandedTerms: Set<string>;
} {
  const qLower = query.toLowerCase();
  const original = tokenize(query);
  const terms = new Map<string, number>();
  for (const t of original) {
    terms.set(t, Math.max(terms.get(t) ?? 0, 1));
  }
  const expandedTerms = new Set<string>(original);

  // Phrase aliases: if the query contains the key phrase, add the aliases.
  for (const [key, vals] of Object.entries(aliases)) {
    const kLower = key.toLowerCase();
    if (kLower.length >= 2 && qLower.includes(kLower)) {
      for (const v of vals) {
        for (const tok of tokenize(v)) {
          if (!terms.has(tok)) terms.set(tok, 0.6);
          expandedTerms.add(tok);
        }
      }
      // Also map tokens of the key to alias tokens.
      for (const tok of tokenize(key)) expandedTerms.add(tok);
    }
  }
  // Token aliases: if a query token equals alias key (or stem), add synonyms.
  for (const t of original) {
    for (const [key, vals] of Object.entries(aliases)) {
      if (stem(key.toLowerCase()) === t || key.toLowerCase() === t) {
        for (const v of vals) {
          for (const tok of tokenize(v)) {
            if (!terms.has(tok)) terms.set(tok, 0.65);
            expandedTerms.add(tok);
          }
        }
      }
    }
  }
  return { terms, original, expandedTerms };
}

export function searchIndex(
  index: SearchIndex,
  query: string,
  opts: SearchOptions = {},
): SearchHit[] {
  const limit = Math.max(1, Math.min(opts.limit ?? 8, 25));
  const q = (query ?? "").trim();
  if (!q) return [];
  const { terms, original, expandedTerms } = expandQuery(q, index.aliases);
  const qLower = q.toLowerCase();
  const N = index.docs.length;
  const hits: SearchHit[] = [];

  for (const d of index.docs) {
    const item = d.item;
    if (opts.types && !opts.types.includes(item.type)) continue;
    if (opts.category && item.category !== opts.category) continue;
    if (opts.verdict && (item.type !== "failure" || item.verdict !== opts.verdict)) continue;

    let score = 0;
    const matched: string[] = [];
    for (const [term, qWeight] of terms) {
      const tf = d.tf.get(term) ?? 0;
      if (tf <= 0) continue;
      const df = index.df.get(term) ?? 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      const denom = tf + K1 * (1 - B + (B * d.len) / index.avgdl);
      score += qWeight * idf * ((tf * (K1 + 1)) / denom);
      matched.push(term);
    }

    // phrase / title bonuses
    if (qLower.length >= 3 && d.textForPhrase.includes(qLower)) score += 2.5;
    let inTitle = 0;
    for (const t of original) if (d.titleTokens.has(t)) inTitle++;
    if (original.length > 0) score += (inTitle / original.length) * 1.5;

    if (score <= 0) continue;
    const matchedOriginal = original.filter((t) => d.tf.has(t));
    const coverage = original.length ? matchedOriginal.length / original.length : 0;
    hits.push({ item, score, coverage, matchedTerms: Array.from(new Set(matched)).slice(0, 12) });
  }

  hits.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return hits.slice(0, limit);
}

export function searchKB(kb: KB, index: SearchIndex, query: string, opts?: SearchOptions): SearchHit[] {
  void kb;
  return searchIndex(index, query, opts);
}

export function summarizeHit(h: SearchHit, fullCard = false): Record<string, unknown> {
  const it = h.item;
  if (it.type === "failure") {
    const base: Record<string, unknown> = {
      id: it.id,
      type: it.type,
      title: it.title,
      category: it.category,
      verdict: it.verdict,
      one_liner: it.one_liner,
      score: Number(h.score.toFixed(3)),
      matched_terms: h.matchedTerms,
    };
    if (fullCard) {
      return {
        ...base,
        hypothesis: it.hypothesis,
        scope: it.scope,
        evidence: it.evidence,
        sample: it.sample,
        cost_model: it.cost_model,
        why_it_failed: it.why_it_failed,
        lessons: it.lessons,
        what_to_test_instead: it.what_to_test_instead,
        pitfalls: it.pitfalls,
        tags: it.tags,
        source: it.source,
        evidence_tier: it.evidence_tier,
        confidence: it.confidence,
        last_verified: it.last_verified,
        ai_hint: it.ai_hint,
      };
    }
    return base;
  }
  if (it.type === "guide") {
    return {
      id: it.id,
      type: it.type,
      title: it.title,
      category: it.category,
      one_liner: it.one_liner,
      tldr: it.tldr,
      score: Number(h.score.toFixed(3)),
      matched_terms: h.matchedTerms,
      note: "Long-form playbook; fetch with get_playbook / GET /api/v1/guides/:id ($0.02).",
    };
  }
  return {
    id: it.id,
    type: it.type,
    title: it.title,
    category: it.category,
    one_liner: it.one_liner,
    score: Number(h.score.toFixed(3)),
    matched_terms: h.matchedTerms,
    note: "Template; fetch with get_template / GET /api/v1/templates/:id ($0.01).",
  };
}

// ---------------------------------------------------------------------------
// Prior-art ranking: concept-first, context-second.
// Instrument names (gold, NQ, BTC) and timeframes (15m, daily) are context,
// not the core hypothesis. A card that merely mentions "gold" in a list of
// markets should not outrank a card about the actual mechanism.
// ---------------------------------------------------------------------------

const GENERIC_QUERY_TERMS = new Set(
  (
    "want wanted trad trade trading strateg strategy strategi idea ideas use using used try trying good best make making money profit profitabl work works working find looking look test testing backtest backtesting system systems method methods way ways thing things please help tell recommend suggest should could would can need needs start starting beginner begin learn learning simple easy really actually new year years month months day days time times " +
    "i me my we our you your it its this that these those a an the of to for on in with and or but if then than so as at by from about into over under more most less least very just only also still even"
  ).split(/\s+/),
);

const INSTRUMENT_TERMS = new Set(
  (
    "nq mnq es mes ym mym rty m2k dax spy sp500 spx qqq qqqm dia iwm tlt gld voo vti aapl msft nvda tsla amzn googl meta gold gc mgc xau silver si sil copper hg platinum pl palladium pa oil crude cl rb ho ng rbob gas btc bitcoin eth ethereum ether crypto cryptocurrency sol solana forex fx currency currencies 6e 6a 6b 6c 6j 6s 6m 6n bond bonds treasury treasuries zn zf zb zt tn ub yield rates stock stocks equity equities etf etfs metal metals commodity commodities energy grain grains wheat corn soy soybean soybeans zm zs zc zw ke dollar euro yen pound futur future futures " +
    "nvidia tesla apple microsoft nasdaq russell dow jones "
  ).split(/\s+/),
);

const TIMEFRAME_TERMS = new Set(
  (
    "1m 5m 15m 30m 1h 2h 4h 1d 1w daily day days intraday rth eth overnight swing minute minutes minut hour hours hourly bar bars tick ticks weekly week weeks monthly month months session sessions " +
    "morning afternoon london new york asia"
  ).split(/\s+/),
);

export interface PriorArtRanked {
  hit: SearchHit;
  conceptCoreCoverage: number;
  conceptFullCoverage: number;
  coreCoverage: number;
  topicMatch: number;
  rank: number;
}

// Coarse topic signatures: map a natural-language idea to card/guide topics
// independent of exact wording. This is what lets "gold moving-average
// crossover" surface the trend-following replication cards.
const TOPIC_SIGNATURES: Array<{ topic: string; query: RegExp; tags: string[] }> = [
  {
    topic: "intraday-breakout",
    query: /\b(orb|opening range|breakout|break out|prior[- ]day high|pdh|opening[- ]range|sweep|false break)\b/i,
    tags: ["orb", "opening-range", "breakout", "intraday-patterns", "sweep", "mean-reversion"],
  },
  {
    topic: "trend",
    query: /\b(trend|trend[- ]following|momentum|moving[- ]average|crossover|ma cross|donchian|xsmom|tsmom|cross[- ]sectional)\b/i,
    tags: ["trend-following", "trend", "momentum", "xsmom", "tsmom", "donchian", "moving-average"],
  },
  {
    topic: "mean-reversion",
    query: /\b(mean[- ]reversion|reversion|revert|fade|contrarian|buy the dip|overbought|oversold)\b/i,
    tags: ["mean-reversion", "fade", "reversion", "sweep"],
  },
  {
    topic: "positioning",
    query: /\b(cot|commitments of traders|positioning|crowding|speculator|hedging pressure|open interest)\b/i,
    tags: ["cot", "positioning", "cftc", "crowding"],
  },
  {
    topic: "ml-llm",
    query: /\b(ai|llm|machine[- ]learning|neural|deep[- ]learning|forecast|predict|chatgpt|gpt|agent)\b/i,
    tags: ["llm", "machine-learning", "ai", "forecast", "agent"],
  },
  {
    topic: "crypto",
    query: /\b(crypto|bitcoin|btc|eth|ethereum|funding|perpetual|basis|carry)\b/i,
    tags: ["crypto", "funding", "carry", "btc", "eth", "basis"],
  },
  {
    topic: "options",
    query: /\b(options?|0dte|zero[- ]dte|gamma|implied volatility|dvol|vix|expiry|friday)\b/i,
    tags: ["options", "0dte", "gamma", "vix", "volatility"],
  },
  {
    topic: "costs-execution",
    query: /\b(cost|costs|commission|slippage|fill|fills|limit order|spread|execution|adverse selection|entry)\b/i,
    tags: ["costs", "execution", "limit-order", "fill", "slippage", "microstructure"],
  },
  {
    topic: "macro-events",
    query: /\b(macro|fomc|fed|inflation|cpi|nfp|payroll|eia|wasde|treasury|bond|auction|event|news)\b/i,
    tags: ["macro", "event", "events", "treasury", "small-markets", "data", "look-ahead"],
  },
  {
    topic: "lead-lag",
    query: /\b(lead[- ]lag|cross[- ]market|intermarket|pairs|cointegration|stat(?:istical)? arb|relative value)\b/i,
    tags: ["lead-lag", "cross-market", "pairs", "cointegration"],
  },
  {
    topic: "calendar",
    query: /\b(calendar|seasonal|seasonality|month[- ]end|monday|day[- ]of[- ]week|turn[- ]of[- ]month|opex|january|summer)\b/i,
    tags: ["calendar", "seasonality", "monday", "month-end", "seasonal", "data"],
  },
  {
    topic: "equities",
    query: /\b(stocks?|equit(?:y|ies)|fund|etf|factor|stock[- ]picking|fund selection|relative strength|sector)\b/i,
    tags: ["equities", "factor", "stock", "etf", "cross-section", "fund"],
  },
  {
    topic: "prop-risk",
    query: /\b(prop|funded|evaluation|drawdown|risk of ruin|position siz|martingale|all[- ]in|short[- ]only|bear[- ]market|payout)\b/i,
    tags: ["prop-firm", "risk", "drawdown", "execution", "account"],
  },
  {
    topic: "data-quality",
    query: /\b(rth|session|data|survivorship|look[- ]?ahead|leakage|repaint|universe|month[- ]end)\b/i,
    tags: ["data", "look-ahead", "rth", "session", "calendar", "month-end"],
  },
  {
    topic: "value-area",
    query: /\b(value[- ]area|vah|val|poc|auction|profile|orderflow|order flow|footprint|delta|absorption)\b/i,
    tags: ["value-area", "auction", "microstructure", "orderflow", "order-flow", "profile"],
  },
];

function matchedTopicTokens(query: string): Set<string> {
  const out = new Set<string>();
  for (const sig of TOPIC_SIGNATURES) {
    if (sig.query.test(query)) for (const t of sig.tags) out.add(t);
  }
  return out;
}

export function priorArtRank(index: SearchIndex, query: string, limit = 10): PriorArtRanked[] {
  const expanded = expandQuery(query, index.aliases);
  const allConceptTerms = new Map<string, number>();
  for (const tok of expanded.original) {
    if (/^\d+$/.test(tok)) continue;
    if (GENERIC_QUERY_TERMS.has(tok)) continue;
    if (INSTRUMENT_TERMS.has(tok)) continue;
    if (TIMEFRAME_TERMS.has(tok)) continue;
    allConceptTerms.set(tok, 1);
  }
  const qLower = query.toLowerCase();
  // If everything was filtered out, there is no concept to match: do not fall
  // back to generic words (otherwise "I want to trade" gets confident matches).
  const conceptTerms = allConceptTerms;
  const conceptList = Array.from(conceptTerms.keys());
  const rawHits = searchIndex(index, query, { limit: 50 });
  const byId = new Map(rawHits.map((h) => [h.item.id, h]));
  const topicTokens = matchedTopicTokens(query);
  // Also consider docs that matched only context terms but might have concept terms.
  const scored: PriorArtRanked[] = [];
  for (const d of index.docs) {
    const hit = byId.get(d.item.id);
    if (!hit) continue;
    const conceptCore = conceptList.filter((t) => d.coreTokens.has(t)).length;
    const conceptFull = conceptList.filter((t) => d.tf.has(t)).length;
    const allQuery = expanded.original;
    const coreCov = allQuery.length ? allQuery.filter((t) => d.coreTokens.has(t)).length / allQuery.length : 0;
    const conceptCoreCov = conceptList.length ? conceptCore / conceptList.length : 0;
    const conceptFullCov = conceptList.length ? conceptFull / conceptList.length : 0;
    const docTopic = new Set(
      tokenize(
        `${d.item.type === "guide" ? d.item.tags.join(" ") + " " + d.item.category : ""} ${d.item.tags.join(" ")} ${d.item.category} ${d.item.title}`,
      ),
    );
    let topicHit = 0;
    outer: for (const t of topicTokens) {
      for (const tok of tokenize(t)) {
        if (docTopic.has(tok)) {
          topicHit = 1;
          break outer;
        }
      }
    }
    const rank =
      conceptCoreCov * 4 +
      topicHit * 2.5 +
      conceptFullCov * 1.5 +
      coreCov * 1.2 +
      Math.min(hit.score, 25) * 0.05 +
      (qLower.length > 3 && d.textForPhrase.includes(qLower) ? 0.5 : 0);
    scored.push({ hit, conceptCoreCoverage: conceptCoreCov, conceptFullCoverage: conceptFullCov, coreCoverage: coreCov, topicMatch: topicHit, rank });
  }
  scored.sort((a, b) => b.rank - a.rank || b.hit.score - a.hit.score);
  return scored.slice(0, limit);
}
