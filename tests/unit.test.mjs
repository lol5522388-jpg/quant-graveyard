import { test } from "node:test";
import assert from "node:assert/strict";
import { loadKB, doSearch, doPreview, doPriorArt, doAudit, doBundle, doSample } from "../dist/kb.js";

const { kb } = loadKB();
const DEMO = !!kb.meta.demo;

test("KB has 30 cards, 11 guides, 7 templates", () => {
  assert.equal(kb.cards.length, DEMO ? 1 : 30);
  assert.equal(kb.guides.length, DEMO ? 1 : 11);
  assert.equal(kb.templates.length, DEMO ? 1 : 7);
  assert.equal(kb.meta.version, "1.0.0");
});

test("no internal fields leak into the compiled KB", () => {
  const { kb } = loadKB();
  for (const it of [...kb.cards, ...kb.guides, ...kb.templates]) {
    for (const k of Object.keys(it)) assert.ok(!k.startsWith("_"), `${it.id} leaked ${k}`);
  }
});

test("search ranks the ORB card first for an opening-range query", () => {
  const r = doSearch("opening range breakout", { limit: 5 });
  assert.equal(r.hits[0].id, "intraday-orb-pdh-1344");
  assert.ok(Array.isArray(r.hits[0].evidence));
  assert.ok((r.hits[0].evidence || []).length >= 2);
});

test("preview returns teaser only (no evidence/lessons)", () => {
  const p = doPreview("opening range breakout", 3);
  assert.ok(p.results.length > 0);
  assert.equal(p.results[0].id, "intraday-orb-pdh-1344");
  assert.ok(!("evidence" in p.results[0]));
  assert.ok(!("lessons" in p.results[0]));
});

test("prior_art_check: ORB idea → likely_already_tested_negative, ORB top match", () => {
  const p = doPriorArt("15 minute opening range breakout on NQ futures", "NQ", "15m RTH");
  assert.equal(p.verdict, "likely_already_tested_negative");
  assert.equal(p.matches[0].id, "intraday-orb-pdh-1344");
  assert.equal(p.matches[0].basis, "direct");
  assert.ok(p.death_reasons.length >= 2);
  assert.ok(p.what_to_do_instead.length >= 2);
  assert.equal(p.next_experiment.pre_registration_template, "pre-registration");
  assert.ok(p.recommended_reading.includes("validation-protocol"));
});

test("prior_art_check: COT idea → cot card", { skip: DEMO }, () => {
  const p = doPriorArt("COT positioning contrarian factor in commodities");
  assert.equal(p.verdict, "likely_already_tested_negative");
  assert.equal(p.matches[0].id, "cot-positioning-factors");
});

test("prior_art_check: moving-average trend idea → family-level (unger/xsmom)", { skip: DEMO }, () => {
  const p = doPriorArt("gold moving average crossover", "GC", "daily");
  assert.equal(p.verdict, "tested_with_mixed_evidence");
  const ids = p.matches.map((m) => m.id);
  assert.ok(ids.includes("unger-titan-replication"));
  assert.ok(ids.includes("xsmom-tsmom-futures"));
  assert.ok(p.matches.some((m) => m.basis === "topic"));
});

test("prior_art_check: unreadable idea → no direct match, not a fake verdict", () => {
  const p = doPriorArt("a trading idea based on lunar weather cycles", "crypto", "1h");
  assert.ok(["adjacent_prior_art", "no_direct_match", "tested_with_mixed_evidence"].includes(p.verdict));
  assert.ok(p.next_experiment.suggested_gate.includes("OOS"));
});

test("prior_art_check: generic 'I want to trade' is not a confident negative", () => {
  const p = doPriorArt("I want to trade");
  assert.notEqual(p.verdict, "likely_already_tested_negative");
  assert.notEqual(p.confidence, "high");
  assert.equal(p.matches.length, 0);
});

test("prior_art_check: QQQ overnight gap mean reversion is not a high-confidence negative from a sweep card", () => {
  const p = doPriorArt("QQQ overnight gap mean reversion", "QQQ", "1h");
  assert.notEqual(p.verdict, "likely_already_tested_negative");
});

test("audit: n=40, verified track record, and 5-account stacking are flagged", () => {
  const r = doAudit(
    "Backtest of a 15m RSI mean-reversion strategy on ES futures, 2019-2026, costs included, stop 1 ATR, OOS 2024-2026, n=40 trades, risk 0.5% per trade, pre-registered.",
  );
  assert.ok(r.findings.some((f) => f.id === "small_sample"));
  // All findings in the paid reading list must be real guide ids.
  const ids = new Set(loadKB().kb.guides.map((g) => g.id));
  for (const g of r.recommended_reading) assert.ok(ids.has(g), `unknown guide ref ${g}`);

  const c = doAudit("My strategy has a verified track record and audited returns of 30%/year for 5 years. Entry on moving average cross, stop 1 ATR, costs included, OOS 2024-2026, risk 1% per trade.");
  assert.ok(c.findings.some((f) => f.id === "unverified_track_record_claim"));
  assert.notEqual(c.verdict, "plausible_verify_forward");

  const p = doAudit("I will pass a 50k evaluation by risking 2% per trade on NQ ORB, trailing stop, target 2R, costs $4/RT, OOS 2023-2026, 5 accounts running the same strategy.");
  assert.ok(p.findings.some((f) => f.id === "account_stacking"));
  assert.ok(p.findings.some((f) => f.id === "risk_per_trade_elevated"));
  assert.ok(p.findings.some((f) => f.id === "prop_math_unmodeled"));
  assert.equal(p.verdict, "fix_before_risking_money");
});

test("audit: dangerous plan → stop_high_risk with must-fix and edge math", () => {
  const r = doAudit(
    "Buy NQ at 9:35 when RSI < 30; exit at 3pm; no stop; 62% win rate, 1:2 R:R; 2019-2026; costs $2.60/RT; OOS 2023-2026; risk 0.5% per trade.",
  );
  assert.equal(r.verdict, "stop_high_risk");
  assert.ok(r.risk_score >= 70);
  assert.ok(r.findings.some((f) => f.id === "explicit_no_stop"));
  assert.ok(r.must_fix.length >= 1);
  assert.ok(r.edge_math);
  assert.equal(r.edge_math.win_rate_pct, 62);
  assert.equal(r.edge_math.reward_risk, 2);
  assert.ok(Math.abs(r.edge_math.gross_expectancy_R - 0.86) < 0.01);
});

test("audit: complete, pre-registered plan → not stop_high_risk", () => {
  const good =
    "Pre-registered hypothesis on 15m RTH MNQ, IS 2019-2022, OOS 2023-2026. Entry next bar open; stop 1 ATR; target 2R. Costs $2.60 + 2 ticks modeled. n=320 trades. OOS net expectancy positive after costs; permutation p<0.05. Paper/forward 60 days before real size. Risk 0.5% per trade, max daily loss 2%, max drawdown 5%. No look-ahead: prior-bar information only. R:R 2:1, win rate 45%.";
  const r = doAudit(good);
  assert.notEqual(r.verdict, "stop_high_risk");
  assert.ok(["fix_before_risking_money", "plausible_verify_forward"].includes(r.verdict));
  assert.ok(r.passed_checks.length >= 5);
});

test("audit: same-day close filter and full-sample threshold are flagged as look-ahead", () => {
  const r = doAudit(
    "Filter stocks to buy when today's close is above the 60-day moving average. Compute the median volume threshold over the full sample, OOS 2024-2026, stop 1 ATR, costs included, risk 1%.",
  );
  assert.ok(r.findings.some((f) => f.id === "lookahead_today_filter"));
  assert.ok(r.findings.some((f) => f.id === "lookahead_full_sample_threshold"));
});

test("audit: 'buy when today's close…' is critical look-ahead; an EOD exit at today's close is only a timing check", () => {
  const buy = doAudit(
    "Buy stocks when today's close is above the 60-day moving average; stop 1 ATR; costs included; OOS 2024-2026; risk 1%.",
  );
  assert.ok(buy.findings.some((f) => f.id === "lookahead_today_filter" && f.severity === "critical"));

  const exit = doAudit(
    "Enter 15m ORB at the next bar open; exit at today's close; stop 1 ATR; costs included; OOS 2024-2026; risk 1%.",
  );
  assert.ok(!exit.findings.some((f) => f.id === "lookahead_today_filter"));
  assert.ok(exit.findings.some((f) => f.id === "today_close_check" && f.severity === "medium"));
});

test("audit: martingale / all-in / guaranteed → critical findings", () => {
  const r = doAudit("Martingale grid bot, all-in on a 50k evaluation, guaranteed 100% win rate, double down on losers.");
  assert.equal(r.verdict, "stop_high_risk");
  const ids = r.findings.map((f) => f.id);
  assert.ok(ids.includes("guarantee_language"));
  assert.ok(ids.includes("martingale_or_averaging_down"));
  assert.ok(ids.includes("all_in_or_entire_account"));
});

test("audit: tiny/empty input → insufficient_input with questions", () => {
  const r = doAudit("I want to trade");
  assert.equal(r.verdict, "insufficient_input");
  assert.ok(r.questions_to_answer.length >= 3);
});

test("bundle includes all content, metadata, license and disclaimer", () => {
  const b = doBundle();
  assert.equal(b.cards.length, DEMO ? 1 : 30);
  assert.equal(b.guides.length, DEMO ? 1 : 11);
  assert.equal(b.templates.length, DEMO ? 1 : 7);
  assert.match(b.license, /Commercial use/);
  assert.ok(b.disclaimer.includes("Not financial advice"));
});

test("sample includes one full card, guide excerpt and template", () => {
  const s = doSample();
  assert.equal(s.card.id, "intraday-orb-pdh-1344");
  assert.ok(s.card.evidence.length >= 2);
  assert.equal(s.guide.id, "look-ahead-audit");
  assert.ok(s.guide.excerpt.length > 500);
  assert.ok(s.template.id);
});
