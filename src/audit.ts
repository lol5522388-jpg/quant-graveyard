import type { SearchHit } from "./types.js";
import { searchIndex, type SearchIndex } from "./search.js";

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface AuditFinding {
  id: string;
  severity: Severity;
  title: string;
  evidence: string;
  why: string;
  fix: string;
  guide_refs?: string[];
  card_refs?: string[];
}

export interface EdgeMath {
  win_rate_pct: number;
  reward_risk: number;
  gross_expectancy_R: number;
  breakeven_win_rate_pct: number;
  cost_note: string;
}

export interface AuditResult {
  verdict: "insufficient_input" | "stop_high_risk" | "fix_before_risking_money" | "plausible_verify_forward";
  risk_score: number;
  summary: string;
  findings: AuditFinding[];
  passed_checks: string[];
  must_fix: string[];
  questions_to_answer: string[];
  edge_math?: EdgeMath;
  matched_prior_art: Array<{
    id: string;
    title: string;
    verdict: string;
    one_liner: string;
    score: number;
    matched_terms: string[];
  }>;
  recommended_reading: string[];
  before_you_trade_checklist: string[];
  disclaimer: string;
}

const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 26,
  high: 15,
  medium: 8,
  low: 4,
  info: 0,
};

const DISCLAIMER =
  "This is a research-quality checklist, not financial advice and not a guarantee. " +
  "It flags common ways backtests and trading plans mislead. Verify everything independently.";

function snippet(text: string, match: string, radius = 60): string {
  const i = text.toLowerCase().indexOf(match.toLowerCase());
  if (i < 0) return match.slice(0, 140);
  const start = Math.max(0, i - radius);
  const end = Math.min(text.length, i + match.length + radius);
  return (start > 0 ? "…" : "") + text.slice(start, end).replace(/\s+/g, " ").trim() + (end < text.length ? "…" : "");
}

function matchAny(text: string, patterns: RegExp[]): { matched: string; pattern: RegExp } | null {
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[0]) return { matched: m[0], pattern: p };
  }
  return null;
}

function hasAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(text));
}

const RE = {
  stop: [
    /\b(stop[- ]?loss|stop\s*at|\bstop\b|hard stop|trailing stop|atr stop|invalidation level|invalidation|cut (the )?loss|max(imum)? loss per trade)\b/i,
    /止[損损]|停[損损]/,
  ],
  costs: [
    /\b(commission|commissions|slippage|spread|fees?|costs?|cost model|transaction cost|round[- ]?trip|bps|basis points|per[- ]?tick|ticks?|tick cost|commissions?)\b/i,
    /手續費|手续费|佣金|滑[價价]|點差|点差|成本/,
  ],
  oos: [
    /\b(out[- ]of[- ]sample|oos|walk[- ]?forward|hold[- ]?out|holdout|forward test|paper trad|out[- ]of[- ]sample test)\b/i,
    /樣本外|样本外|前向測試|向前測試/,
  ],
  preReg: [
    /\b(pre[- ]?regist\w*|registered hypothesis|hypothesis first|written before|preregistered)\b/i,
    /預先註冊|预先注册|先寫假設|先写假设/,
  ],
  sizing: [
    /\b(position siz\w*|risk per trade|percent risk|%\s*risk|risk(?:ing)?\s+(?:up to\s+)?\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*%\s*(?:per trade|risk)|fixed fractional|kelly|max(?:imum)? drawdown|drawdown limit|daily loss limit|risk budget)/i,
    /倉位|仓位|每筆風險|每笔风险|風險|风险|回撤/,
  ],
  prop: [
    /\b(prop firm|proprietary firm|evaluation|eval account|funded account|trailing drawdown|daily loss limit|dll|mll|consistency rule|payout|Topstep|The5ers|Apex|TradeDay|FFN|BluSky)\b/i,
    /考核|出金|回撤|自營|自营/,
  ],
  propDetail: [
    /\b(trailing (?:max(?:imum)? )?loss|trailing drawdown|mll|dll|daily loss limit|consistency rule|consistency|payout cap|max(?:imum)? loss|failure threshold|qualifying days?)\b/i,
    /追蹤|追踪|每日虧損|每日亏损|一致性|出金上限|最大虧損|最大亏损/,
  ],
  dataScope: [
    /\b(201[5-9]|202[0-6]|years?|markets?|instruments?|trades?\b|sample|RTH|1m|5m|15m|daily|futures?|CFD|equit(y|ies)|crypto|BTC|ETH|NQ|MNQ|ES|MES|GC|MGC|CL|6E)\b/i,
  ],
  tradePlan: [
    /\b(entry|enter|long|short|buy|sell|trade|strategy|backtest|signal|position|take profit|target|exit)\b/i,
    /進場|交易|做多|做空|策略|回測|回测|止盈|出場|出场/,
  ],
  tradeExecution: [
    /\b(entry|enter|long|short|buy|sell|stop|target|exit|risk|position|trade|strategy|backtest|signal)\b/i,
    /進場|交易|做多|做空|止[損损]|止盈|倉位|仓位|策略/,
  ],
  multipleTesting: [
    /\b(multiple[- ]test|multiple comparison|multiple hypothesis|data snooping|p[- ]?hack|deflated sharpe|dsr|pbo|bonferroni|benjamini|bonferroni|variants|combinations|n_tests|number of tests)\b/i,
    /多重測試|多重检验|數據挖掘|数据挖掘/,
  ],
  guarantee: [
    /\b(guarantee[ds]?|risk[- ]free|can'?t lose|cannot lose|sure thing|holy grail|100%\s*win|never lose|assured profit|no[- ]risk)\b/i,
    /保證|保证|穩賺|稳赚|必賺|必赚|只賺不賠|只赚不赔/,
  ],
  martingale: [
    /\b(martingale|double (down|the stake|position)|average down|add(ing)? to losers?|recovery mode|grid (trading|bot))\b/i,
    /馬丁格爾|马丁格尔|攤平|摊平|加碼|加码|逆勢加倉|逆势加仓/,
  ],
  allIn: [
    /\b(all[- ]?in|risk (the )?(entire|whole|full) account|entire account|whole account|full account|max(imum)? leverage|100%\s*of (the )?account|bet (the )?(farm|house))\b/i,
    /全倉|全仓|梭哈|滿倉|满仓|孤注一擲/,
  ],
  explicitNoStop: [
    /\b(no stop[- ]?loss|no stop|without (a )?stop|mental stop|hold through (the )?drawdown|never cut (a )?loss|no exit until)\b/i,
    /不設止損|不设止损|沒有止損|没有止损|不設停損|不设停损|死扛/,
  ],
  lookaheadToday: [
    /\b(today'?s? (close|high|low|range|volume)|current day'?s? (close|high|low)|same[- ]day (close|high|low)|day'?s close|end[- ]of[- ]day close)\b/i,
    /當日收盤|当日收盘|當日最高|当日最高|當日最低|当日最低|今天收盤|今天收盘/,
  ],
  lookaheadFilterContext: [
    /\b(filter|signal|entry|enter|choose|chose|decide|screen|rank|select|only (trade|take)|requires?)\b/i,
    /過濾|过滤|信號|信号|進場|进场|選擇|选择|篩選|筛选/,
  ],
  lookaheadTodayFilter: [
    /\b(?:buy|sell|enter|short|long|filter|signal|screen|rank|select|choose|decide|only (?:trade|take))\b.{0,80}\b(?:today'?s? (?:close|high|low|range|volume)|current day'?s? (?:close|high|low)|day'?s close)\b|\b(?:today'?s? (?:close|high|low|range|volume)|current day'?s? (?:close|high|low)|day'?s close)\b.{0,80}\b(?:buy|sell|enter|short|long|filter|signal|screen|rank|select|choose|decide)\b/i,
    /(?:買入|买入|賣出|卖出|做多|做空|過濾|过滤|篩選|筛选).{0,40}(?:當日|当日|今天).{0,10}(?:收盤|收盘|最高|最低)|(?:當日|当日|今天).{0,10}(?:收盤|收盘|最高|最低).{0,40}(?:買入|买入|賣出|卖出|做多|做空)/,
  ],
  lookaheadSameBar: [
    /\b(same[- ]?(bar|candle)|within (the )?(entry|signal) bar|entry[- ]bar (high|low|stop)|signal[- ]bar (high|low)|trail(ing)?\s+(stop|stop[- ]?loss)?\s*(using|with|on)?\s*(the )?same (bar|candle)|same bar (high|low))\b/i,
    /同一根(?:K|k|bar|candle)|當根(?:K|k)|当根(?:K|k)|同一根K線/,
  ],
  lookaheadFullSample: [
    /\b(full[- ]sample|whole sample|entire (dataset|sample|history)|all (available )?data)\b(?=.{0,80}\b(median|threshold|quantile|mean|filter|parameter|cutoff|rank|top)\b)|\b(median|threshold|quantile|mean|cutoff)\b(?=.{0,80}\b(full[- ]sample|whole sample|entire (dataset|sample|history)|all (available )?data)\b)/i,
    /全樣本|全样本|整體中位數|整体中位数/,
  ],
  survivorship: [
    /\b(survivorship|current (constituents|members|universe)|today'?s (top|biggest|listed)|top performers (today|now)|only (stocks|companies) (that|which) (survived|are listed)|look[- ]?ahead on (the )?universe)\b/i,
    /倖存者|幸存者|當前成分股|当前成分股/,
  ],
  gapStop: [
    /\b(gap|overnight|news)\b.{0,60}\b(stop|fill|slippage)\b|\b(stop|fill)\b.{0,60}\b(gap|overnight)\b/i,
    /跳空|缺口|隔夜/,
  ],
  overfit: [
    /\b(grid[- ]?search|parameter sweep|swept? (over )?[0-9]+|tried\s+[0-9,]+\s+(variants|combinations|parameters|settings)|best (parameters|settings|result)|optimized? (over|on) (the )?(whole|full|entire|same)|curve[- ]?fit|overfit(ting)?|data mined|cherry[- ]?picked)\b/i,
    /過度擬合|过拟合|參數掃描|参数扫描|網格搜索|网格搜索/,
  ],
  shortSample: [
    /\b(only\s+(the\s+)?(last\s+)?(one|two|three|four|1|2|3|4|\d+)\s+(years?|months?|weeks?)|recent\s+(bull|bear|rally|crash|run)|since\s+202[4-6]|last\s+(2|3|6|12)\s+months|only\s+20(2[3-6]))\b/i,
    /只回測|只回测|只測了|只测了|最近.{0,4}(個月|个月|年)/,
  ],
  highRiskPerTrade: [/\brisk(?:ing)?\s+(?:up to\s+)?(\d+(?:\.\d+)?)\s*%/i],
  highLeverage: [/\b(\d{2,})\s*x\s*(?:leverage|margin|notional)|\b(?:leverage|margin)\s*(?:of|:|=)?\s*(\d{2,})\s*x/i],
  accountStacking: [
    /\b(stack(?:ing)? accounts?|account stacking|open (a )?new account (after|when|each time) (i |you )?(blow|fail)|multiple accounts? (with |running )?(the )?same (strategy|system)|copy (the )?same (strategy|trades?) (across|to) (all|several|multiple) accounts?|\d+\s+accounts?\b.{0,40}\bsame (strategy|system)\b|(?:5|10|15|20|21)\s+(?:prop\s+)?accounts?)\b/i,
    /多個帳戶同一策略|多个账户同一策略|爆倉.*開新|爆仓.*开新/,
  ],
  unrealisticFill: [
    /\b(fill(?:ed)? at (?:the )?(?:exact )?(?:high|low)|buy(?:ing)? at the low|sell(?:ing)? at the high|perfect fill|zero slippage|no slippage|assume[ds]? (?:perfect )?fill|limit order (?:always )?fills?|guaranteed fill)\b/i,
    /完美成交|零滑點|零滑点|一定成交|必定成交/,
  ],
  sharpOnly: [
    /\b(sharpe\s*(?:of|:|=|is)?\s*[3-9](?:\.\d+)?|annual(?:ized)? return\s*(?:of|:|=|is)?\s*(?:[1-9]\d{2,}|[3-9]\d)\s*%|no losing (month|year)|never had a losing|win rate\s*(?:of|:|=|is)?\s*(?:8\d|9\d|100)\s*%)\b/i,
    /勝率\s*(?:8\d|9\d|100)\s*%|胜率\s*(?:8\d|9\d|100)\s*%/,
  ],
  portfolioOverlap: [
    /\b(20|15|10)\s+accounts?\b|\b(copy|correlat)\w*\s+(the\s+)?same\b/i,
  ],
  dataQuality: [
    /\b(yahoo(?:\s+finance)?|free data|unadjusted|no volume|synthetic|cfd|spread bet|metatrader|mt4|mt5)\b/i,
    /免費數據|免费数据|未調整|未调整/,
  ],
  noBacktestMention: [
    /\b(backtest|simulat|test(ed)? on|historical|data|sample|years?|trades?)\b/i,
    /回測|回测|模擬|模拟|歷史|历史|樣本|样本/,
  ],
  livePnlClaim: [
    /\b(verified (?:track record|payout)|audited (?:track record|returns)|proven (?:profitable|system)|live (?:track record|payout)s?)\b/i,
    /實盤驗證|实盘验证|審計|审计/,
  ],
};

const GUIDE_REFS: Record<string, string[]> = {
  stop: ["validation-protocol", "execution-and-ops"],
  costs: ["cost-and-capacity", "validation-protocol"],
  oos: ["validation-protocol", "look-ahead-audit"],
  preReg: ["validation-protocol"],
  sizing: ["prop-firm-math", "execution-and-ops"],
  prop: ["prop-firm-math", "prop-firm-rules"],
  multipleTesting: ["validation-protocol"],
  lookahead: ["look-ahead-audit", "validation-protocol"],
  overfit: ["validation-protocol", "ai-agent-failure-modes"],
  smallSample: ["validation-protocol", "beginner-90-day-roadmap"],
  guarantee: ["ai-agent-failure-modes", "prop-firm-math"],
  martingale: ["execution-and-ops", "prop-firm-math"],
  allIn: ["prop-firm-math", "execution-and-ops"],
  accountStacking: ["prop-firm-math", "prop-firm-rules"],
  unrealisticFill: ["cost-and-capacity", "look-ahead-audit"],
  dataQuality: ["data-source-catalog", "validation-protocol"],
};

function parseEdgeMath(text: string): EdgeMath | null {
  const pct = text.match(/(?:win\s*rate|winrate|hit\s*rate|accuracy)\s*(?:of|:|=|is|at)?\s*(\d+(?:\.\d+)?)\s*%/i)
    ?? text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:win\s*rate|winrate|hit\s*rate)/i);
  if (!pct) return null;
  const p = Number(pct[1]);
  if (!(p > 0 && p <= 100)) return null;

  // Reward:risk like 1:2, 2:1, 1:0.75, "RR 2.5"
  let rr: number | null = null;
  const rrColon = text.match(/\b(?:r\s*[:\/]\s*r|reward\s*[:\-]?\s*risk|risk\s*[:\-]?\s*reward|rr)\s*(?:of|:|=|is)?\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)/i);
  if (rrColon) {
    const a = Number(rrColon[1]);
    const b = Number(rrColon[2]);
    if (a > 0 && b > 0) rr = /risk\s*[:\-]?\s*reward/i.test(rrColon[0]) ? b / a : a / b;
  }
  if (rr === null) {
    const rrSimple = text.match(/\b(?:rr|r\s*[:\/]\s*r|reward\s*[:\-]?\s*risk)\s*(?:of|:|=|is)?\s*(\d+(?:\.\d+)?)\b/i);
    if (rrSimple) rr = Number(rrSimple[1]);
  }
  if (rr === null && /1\s*:\s*2/.test(text)) rr = 2;
  if (rr === null && /2\s*:\s*1/.test(text)) rr = 2;
  if (rr === null) {
    const words = text.match(/\b(?:reward\s*(?:is|of)?\s*(\d+(?:\.\d+)?)\s*(?:r|times|×)|(?:target|tp)\s*(?:of|:|=|is)?\s*(\d+(?:\.\d+)?)\s*r)\b/i);
    if (words) rr = Number(words[1] ?? words[2]);
  }
  if (rr === null || !(rr > 0)) return null;

  const pDec = p / 100;
  const gross = pDec * rr - (1 - pDec) * 1;
  const breakeven = (1 / (1 + rr)) * 100;
  const hasCostMention = hasAny(text, RE.costs);
  return {
    win_rate_pct: Number(p.toFixed(2)),
    reward_risk: Number(rr.toFixed(2)),
    gross_expectancy_R: Number(gross.toFixed(3)),
    breakeven_win_rate_pct: Number(breakeven.toFixed(1)),
    cost_note: hasCostMention
      ? "Expectancy shown is gross (before commissions, spread, slippage, fees). Subtract your real round-trip cost in R; if cost is more than ~30% of gross edge, the edge is fragile."
      : "No cost model was detected. Gross expectancy is before commissions/spread/slippage; a small edge can disappear entirely after costs.",
  };
}

export function auditPlan(planRaw: string, index: SearchIndex): AuditResult {
  const plan = String(planRaw ?? "").trim();
  const findings: AuditFinding[] = [];
  const passed: string[] = [];
  const mustFix: string[] = [];
  const questions: string[] = [];
  const add = (f: AuditFinding) => findings.push(f);

  const explicitNoStop = matchAny(plan, RE.explicitNoStop);
  const hasStop = !explicitNoStop && hasAny(plan, RE.stop);
  const hasCosts = hasAny(plan, RE.costs);
  const hasOos = hasAny(plan, RE.oos);
  const hasPre = hasAny(plan, RE.preReg);
  const hasSizing = hasAny(plan, RE.sizing);
  const hasProp = hasAny(plan, RE.prop);
  const hasPropDetail = hasAny(plan, RE.propDetail);
  const hasScope = hasAny(plan, RE.dataScope);
  const hasBacktest = hasAny(plan, RE.noBacktestMention);
  const hasMulti = hasAny(plan, RE.multipleTesting);
  const isTradePlan = hasAny(plan, RE.tradePlan) || plan.length > 120;
  const tooShort = plan.length < 60;

  if (hasStop) passed.push("A stop-loss or invalidation rule is mentioned.");
  if (hasCosts) passed.push("Transaction costs (commission/spread/slippage) are mentioned.");
  if (hasOos) passed.push("An out-of-sample / forward method is mentioned.");
  if (hasSizing) passed.push("Position sizing or a drawdown/risk limit is mentioned.");
  if (hasPre) passed.push("The hypothesis is pre-registered (or written before testing).");
  if (hasMulti) passed.push("Multiple testing / number of variants is acknowledged.");
  if (hasScope) passed.push("A data scope (period, market, timeframe, sample) is mentioned.");
  if (hasProp) passed.push("Prop-firm constraints are considered.");

  // ---- Critical / high-risk pattern checks ----

  const guarantee = matchAny(plan, RE.guarantee);
  if (guarantee) {
    add({
      id: "guarantee_language",
      severity: "critical",
      title: "Guarantee / near-certain language",
      evidence: snippet(plan, guarantee.matched),
      why: "A verifiable trading edge is never guaranteed. This phrasing is a red flag for hype, survivorship bias, or a hidden tail risk.",
      fix: "Replace with an explicit distribution: sample size, worst drawdown, tail scenarios, and what would falsify the claim.",
      guide_refs: GUIDE_REFS.guarantee,
    });
  }

  const martingale = matchAny(plan, RE.martingale);
  if (martingale) {
    add({
      id: "martingale_or_averaging_down",
      severity: "critical",
      title: "Martingale / averaging down / no-loss recovery logic",
      evidence: snippet(plan, martingale.matched),
      why: "Position size increases after losses. A single tail event can exceed the account's loss limit; expected value is unchanged or worse while ruin risk rises.",
      fix: "Use fixed-fractional risk per trade with a hard daily loss limit; do not increase size to recover losses.",
      guide_refs: GUIDE_REFS.martingale,
    });
  }

  const allIn = matchAny(plan, RE.allIn);
  if (allIn) {
    add({
      id: "all_in_or_entire_account",
      severity: "critical",
      title: "All-in / full-account risk",
      evidence: snippet(plan, allIn.matched),
      why: "Risking the whole account in one trade (or at full leverage) turns a probabilistic edge into a single-point-of-failure gamble; gaps can exceed stops.",
      fix: "Cap risk per trade (e.g. 0.25–1% of the account) and per day; model gap-through-stop scenarios.",
      guide_refs: GUIDE_REFS.allIn,
    });
  }

  if (explicitNoStop) {
    add({
      id: "explicit_no_stop",
      severity: "critical",
      title: "No stop-loss / mental stop",
      evidence: snippet(plan, explicitNoStop.matched),
      why: "A mental stop is not a risk limit. Without a hard exit, one gap or news event can exceed the maximum drawdown and end the evaluation.",
      fix: "Define a hard stop or explicit invalidation rule before entry, and size so a stop-out is a known, small loss.",
      guide_refs: GUIDE_REFS.stop,
    });
  } else if (isTradePlan && !hasStop && !tooShort) {
    add({
      id: "missing_stop",
      severity: "high",
      title: "No exit / stop rule described",
      evidence: "No stop-loss or invalidation rule found in the plan.",
      why: "Every trade needs a pre-defined loss point. 'Exit at the end of the day' is not a stop if a gap or fast move can exceed your account's loss limit.",
      fix: "Add a hard stop (price or ATR/volatility based), a time stop, and a daily loss limit; stress-test gap-through-stop.",
      guide_refs: GUIDE_REFS.stop,
    });
  } else if (hasStop) {
    // passed handled above
  }

  const sameBar = matchAny(plan, RE.lookaheadSameBar);
  if (sameBar) {
    add({
      id: "lookahead_same_bar",
      severity: "critical",
      title: "Same-bar look-ahead / impossible fill",
      evidence: snippet(plan, sameBar.matched),
      why: "A trailing stop or fill computed from the same bar's high/low can use the future path of that bar. We measured a variant where 96.4% of the apparent edge came from this ordering bug.",
      fix: "Use prior-bar information only; fill at the next bar's open (or model the intrabar path conservatively); never trail a stop with the current bar's high and then fill against that same bar's low.",
      guide_refs: GUIDE_REFS.lookahead,
    });
  }

  const today = matchAny(plan, RE.lookaheadToday);
  const todayFilter = today ? matchAny(plan, RE.lookaheadTodayFilter) : null;
  const todaySnippet = today ? snippet(plan, today.matched, 70) : "";
  const isExitToday =
    /\b(exit|close|flat|flatten|take[- ]?profit|target|end[- ]of[- ]day|eod)\b.{0,45}\b(today'?s? (close|high|low|range|volume)|current day'?s? (close|high|low)|day'?s close)\b/i.test(todaySnippet) ||
    /\b(today'?s? (close|high|low|range|volume)|current day'?s? (close|high|low)|day'?s close)\b.{0,30}\b(exit|close|flat|flatten|take[- ]?profit|target)\b/i.test(todaySnippet);
  if (today && todayFilter && !isExitToday) {
    add({
      id: "lookahead_today_filter",
      severity: "critical",
      title: "Today's close/high/low used as an entry filter",
      evidence: snippet(plan, today.matched),
      why: "If a filter uses today's close, high, low or full-day range, the decision cannot be made until the day is over. That is look-ahead and inflates backtests.",
      fix: "Use only information available at decision time (e.g. previous day's close/high/low or a completed prior bar); shift the filter by one bar/day.",
      guide_refs: GUIDE_REFS.lookahead,
    });
  } else if (today) {
    add({
      id: "today_close_check",
      severity: "medium",
      title: "Today's close/high/low is referenced — verify timing",
      evidence: snippet(plan, today.matched),
      why: "Referencing today's close is fine for an exit, but not for an entry filter or size decision. Our MA20/close filter tests flipped from positive to negative once the close was lagged by one day.",
      fix: "State exactly which bar is known at the entry decision. If it is the current day's close, move the filter to the prior day.",
      guide_refs: GUIDE_REFS.lookahead,
    });
  }

  const fullSample = matchAny(plan, RE.lookaheadFullSample);
  if (fullSample) {
    add({
      id: "lookahead_full_sample_threshold",
      severity: "high",
      title: "Threshold/median computed on the full sample",
      evidence: snippet(plan, fullSample.matched),
      why: "A threshold derived from the entire dataset (including future dates) leaks future distribution information into every historical decision.",
      fix: "Compute thresholds from a trailing/expanding window only, or from a training fold strictly before the test period.",
      guide_refs: GUIDE_REFS.lookahead,
    });
  }

  const surv = matchAny(plan, RE.survivorship);
  if (surv) {
    add({
      id: "survivorship_universe",
      severity: "high",
      title: "Survivorship / universe look-ahead",
      evidence: snippet(plan, surv.matched),
      why: "Testing on today's listed/top constituents quietly selects winners that survived; it is one of the most common ways a stock backtest looks better than live.",
      fix: "Use point-in-time constituent lists and delisted names; document how the universe was constructed.",
      guide_refs: GUIDE_REFS.lookahead,
    });
  }

  const gapStop = matchAny(plan, RE.gapStop);
  if (gapStop) {
    add({
      id: "gap_through_stop",
      severity: "medium",
      title: "Gap/overnight stop fill assumption — verify",
      evidence: snippet(plan, gapStop.matched),
      why: "If a gap crosses your stop, the realistic fill is worse than the stop price, often much worse. A 10bp cost model understates this tail.",
      fix: "Model gap-through-stop fills (e.g. next open) and include an overnight/gap scenario; don't assume fills at the stop price across gaps.",
      guide_refs: ["cost-and-capacity", "execution-and-ops"],
    });
  }

  const overfit = matchAny(plan, RE.overfit);
  if (overfit && !hasMulti) {
    add({
      id: "overfitting_no_correction",
      severity: "high",
      title: "Parameter search without multiple-testing correction",
      evidence: snippet(plan, overfit.matched),
      why: "Searching many variants and keeping the best almost always finds noise. Our 1,344-variant intraday screen had top in-sample variants that lost money out-of-sample (t = -3.55).",
      fix: "Pre-register, report the number of variants tested, keep a write-only registry, and use OOS/rolling tests + deflated Sharpe / PBO or permutation tests.",
      guide_refs: GUIDE_REFS.overfit,
    });
  } else if (overfit && hasMulti) {
    add({
      id: "overfitting_acknowledged",
      severity: "low",
      title: "Parameter search acknowledged — show the correction",
      evidence: snippet(plan, overfit.matched),
      why: "Acknowledging multiple testing is good, but the correction and the number of tests must be explicit.",
      fix: "Report n_tests and the OOS/DSR/PBO or permutation result; keep all variants in a registry, not just the winner.",
      guide_refs: GUIDE_REFS.overfit,
    });
  }

  if (isTradePlan && !hasOos && !tooShort) {
    add({
      id: "missing_oos",
      severity: "high",
      title: "No out-of-sample / walk-forward test",
      evidence: "No OOS, walk-forward or holdout period detected.",
      why: "In-sample performance is not evidence. Across our own factory tests, in-sample Sharpe had little predictive value for OOS; 30 of 30 factor legs failed to beat the baseline OOS.",
      fix: "Split by time (train early, test later), use rolling/walk-forward folds, and report only OOS numbers for the verdict.",
      guide_refs: GUIDE_REFS.oos,
    });
  }

  if (isTradePlan && !hasCosts && !tooShort) {
    add({
      id: "missing_costs",
      severity: "high",
      title: "No cost model",
      evidence: "No commission, spread, slippage or fee assumption found.",
      why: "Costs are the most common cause of a positive backtest becoming a losing strategy. One internal 1-minute system had gross +$770 and costs of $2,574 (3.3x the gross) in a year.",
      fix: "Add real round-trip cost per trade (commission + spread + slippage); report cost share; require average trade >= 2–3x round-trip cost.",
      guide_refs: GUIDE_REFS.costs,
    });
  }

  const highRisk = plan.match(RE.highRiskPerTrade[0]);
  if (highRisk) {
    const pct = Number(highRisk[1]);
    if (pct >= 10) {
      add({
        id: "risk_per_trade_extreme",
        severity: "critical",
        title: `Risk per trade is ${pct}% — account-ending`,
        evidence: snippet(plan, highRisk[0]),
        why: "A 10%+ risk per trade means a normal losing streak can breach a prop firm's max loss or wipe a small account. Gap risk can exceed the stop.",
        fix: "Size to 0.25–1% risk per trade in an evaluation, 0.25–0.5% funded; cap daily loss well below the firm's limit.",
        guide_refs: ["prop-firm-math", "execution-and-ops"],
      });
    } else if (pct >= 3) {
      add({
        id: "risk_per_trade_high",
        severity: "high",
        title: `Risk per trade is ${pct}% — high`,
        evidence: snippet(plan, highRisk[0]),
        why: "Even with a positive edge, 3%+ per trade makes a 5–6 loss streak dangerous and can breach a daily loss limit.",
      fix: "Consider 0.25–1% per trade depending on account rules and win/loss profile; stress-test the losing streak.",
      guide_refs: ["prop-firm-math"],
    });
    } else if (pct >= 2) {
      add({
        id: "risk_per_trade_elevated",
        severity: "medium",
        title: `Risk per trade is ${pct}% — elevated for an evaluation`,
        evidence: snippet(plan, highRisk[0]),
        why: "2% per trade on a 50k evaluation is roughly $1,000 — close to a $1,000 daily loss limit and half of a $2,000 trailing max loss. A few consecutive losses can end the account.",
        fix: "For an evaluation, consider 0.5–1% per trade and cap daily loss well below the firm's DLL; reserve 1.5–2% only if the edge and stop distance justify it.",
        guide_refs: ["prop-firm-math", "execution-and-ops"],
      });
    }
  }

  const lev = plan.match(RE.highLeverage[0]);
  if (lev) {
    const x = Number(lev[1] ?? lev[2] ?? 0);
    if (x >= 10) {
      add({
        id: "high_leverage",
        severity: "high",
        title: `${x}x leverage`,
        evidence: snippet(plan, lev[0]),
        why: "High leverage magnifies gap risk and slippage; a stop is not guaranteed to fill at the stop price, so account loss can exceed the intended risk.",
        fix: "Size from stop distance and account risk, not from maximum leverage; stress-test a gap through the stop.",
        guide_refs: ["prop-firm-math", "execution-and-ops"],
      });
    }
  }

  const small = plan.match(/\b(?:n\s*=\s*(\d+)|(\d+)\s+trades?|only\s+(\d+)\s+(?:days?|weeks?|months?|trades?))\b/i);
  if (small) {
    const n = Number(small[1] ?? small[2] ?? small[3] ?? 0);
    const isTrades = /\btrades?\b/i.test(small[0]);
    const isNEquals = /^n\s*=/i.test(small[0]);
    if (n > 0 && n < 100 && (isTrades || isNEquals)) {
      add({
        id: "small_sample",
        severity: "high",
        title: `Small sample (${n} trades)`,
        evidence: snippet(plan, small[0]),
        why: "With fewer than ~100 trades, a win rate or Sharpe estimate has wide error bars; a few lucky trades can dominate. We measured a 7.6pp sampling sd on a prop pass-rate estimate, which is larger than most claimed improvements.",
        fix: "Collect more trades, report confidence intervals, and treat the result as a hypothesis until it survives a larger OOS sample.",
        guide_refs: GUIDE_REFS.smallSample,
      });
    }
  }

  const shortSample = matchAny(plan, RE.shortSample);
  if (shortSample) {
    add({
      id: "short_history",
      severity: "medium",
      title: "Short / recent-only history",
      evidence: snippet(plan, shortSample.matched),
      why: "A strategy that only works in a recent bull market or a single regime is a regime bet, not a verified edge. Our crypto trend sample (2023–2026) looked good but was one regime; our 3-month-refit variants looked great recently and lost 40–57% in prior years.",
      fix: "Test across multiple regimes (including a bear market / high-vol period), or explicitly label it as a regime bet with position-size limits.",
      guide_refs: ["validation-protocol", "beginner-90-day-roadmap"],
    });
  }

  const stack = matchAny(plan, RE.accountStacking);
  if (stack) {
    add({
      id: "account_stacking",
      severity: "high",
      title: "Multiple accounts / account stacking",
      evidence: snippet(plan, stack.matched),
      why: "Stacking accounts (especially opening a new one after blowing one) is prohibited by major prop firms and multiplies correlated risk. 20 accounts with the same strategy is one trade, not 20 independent chances.",
      fix: "Run accounts concurrently under the firm's rules, keep one strategy per account, and treat correlated accounts as one risk unit.",
      guide_refs: GUIDE_REFS.accountStacking,
    });
  }

  const fill = matchAny(plan, RE.unrealisticFill);
  if (fill) {
    add({
      id: "unrealistic_fill",
      severity: "high",
      title: "Unrealistic fill / perfect execution assumption",
      evidence: snippet(plan, fill.matched),
      why: "Assuming perfect fills (at the high/low, zero slippage, limit orders always fill) removes the exact costs and adverse selection that kill thin edges. In our fill study, limit orders that missed 9% of trades had those trades averaging +0.45R.",
      fix: "Use next-bar open or conservative stop-limit fills; model 1 tick through on stop/limit assumptions; include adverse selection and partial fills.",
      guide_refs: GUIDE_REFS.unrealisticFill,
    });
  }

  const sharp = matchAny(plan, RE.sharpOnly);
  if (sharp) {
    add({
      id: "too_good_to_be_true",
      severity: "medium",
      title: "Headline numbers look exceptional — check for hidden risk",
      evidence: snippet(plan, sharp.matched),
      why: "High Sharpe, 90%+ win rates or never-losing months usually hide tail risk, survivorship, look-ahead or an unmodeled cost. Verify drawdowns and tail losses before believing them.",
      fix: "Report max drawdown, worst day/week, exposure, turnover and cost share; stress-test the worst historical window.",
      guide_refs: ["validation-protocol", "cost-and-capacity"],
    });
  }

  const claim = matchAny(plan, RE.livePnlClaim);
  if (claim) {
    add({
      id: "unverified_track_record_claim",
      severity: "high",
      title: "Claims of a verified / audited track record",
      evidence: snippet(plan, claim.matched),
      why: "Audited live track records are rare and easy to claim. Without a third-party audit or broker statements (net of fees, full drawdown, all accounts), this is marketing, not evidence.",
      fix: "Ask for the audit report / broker statements, the net-of-fee equity curve including drawdowns, the full account count and the bad years. If none can be produced, treat the claim as unverified.",
      guide_refs: ["practitioner-field-guide", "validation-protocol"],
    });
  }

  if (isTradePlan && !hasSizing && !tooShort) {
    add({
      id: "missing_risk_limits",
      severity: "high",
      title: "No position sizing or drawdown limit",
      evidence: "No per-trade risk, daily loss limit or max drawdown rule found.",
      why: "Without explicit risk limits, even a positive-expectancy strategy can fail an evaluation through one bad day. Prop-firm limits (trailing max loss, daily loss limit, consistency) must be modeled, not assumed.",
      fix: "Specify risk per trade, max daily loss, max total drawdown, and stop-trading conditions; simulate the account rules, including gap risk.",
      guide_refs: GUIDE_REFS.sizing,
    });
  }

  const dataQ = matchAny(plan, RE.dataQuality);
  if (dataQ) {
    add({
      id: "data_quality_question",
      severity: "low",
      title: "Data source / quality needs verification",
      evidence: snippet(plan, dataQ.matched),
      why: "Free / unadjusted / CFD data can differ from the actual instrument (roll gaps, dividends, spreads, short history). For futures, back-adjusted continuous contracts can create fake gap or price effects.",
      fix: "Document the data source, adjustment method, roll handling, session window (RTH/ETH) and timestamp timezone.",
      guide_refs: GUIDE_REFS.dataQuality,
    });
  }

  if (isTradePlan && !hasScope && !tooShort) {
    add({
      id: "missing_data_scope",
      severity: "medium",
      title: "No data scope described",
      evidence: "No period, market, timeframe or sample size found.",
      why: "Without scope, a result cannot be reproduced or compared. Most 'edges' are specific to one market/session/period.",
      fix: "State market(s), timeframe, session window, date range, data source, number of trades and sample size.",
      guide_refs: ["validation-protocol", "data-source-catalog"],
    });
  }

  if (!hasPre && !tooShort) {
    add({
      id: "missing_pre_registration",
      severity: "medium",
      title: "No pre-registered hypothesis / falsification rule",
      evidence: "No pre-registration or explicit 'what would prove this wrong' statement found.",
      why: "Without a written hypothesis and falsification rule, it is too easy to adjust parameters after seeing results (implicit overfitting).",
      fix: "Fill in the pre-registration template before running the next test; write the hypothesis, metric, period, gate and kill criteria.",
      guide_refs: GUIDE_REFS.preReg,
    });
  }

  if (hasProp && !hasPropDetail && !tooShort) {
    add({
      id: "prop_math_unmodeled",
      severity: "medium",
      title: "Prop-firm account rules need explicit simulation",
      evidence: "Prop evaluation is mentioned, but no explicit account-rule model (trailing MLL, daily loss limit, consistency, payout cap, qualifying days) was found.",
      why: "Pass rate depends on trailing max loss, daily loss limit, consistency rules, fees and payout caps — not just strategy P&L. Gap risk can breach a trailing max loss even with a stop.",
      fix: "Simulate the exact firm rules (trailing vs fixed MLL, DLL, consistency, fees) on the OOS equity curve and report P(pass), P(fail), median days and net EV.",
      guide_refs: ["prop-firm-math", "prop-firm-rules"],
    });
  }

  // ---- Math block ----
  const edgeMath = parseEdgeMath(plan);
  if (edgeMath) {
    if (edgeMath.gross_expectancy_R <= 0) {
      add({
        id: "negative_or_zero_expectancy",
        severity: "critical",
        title: "Stated win rate / R:R implies non-positive gross expectancy",
        evidence: `win rate ${edgeMath.win_rate_pct}% with reward:risk ${edgeMath.reward_risk}:1 => ${edgeMath.gross_expectancy_R}R per trade gross`,
        why: `At ${edgeMath.win_rate_pct}% wins and ${edgeMath.reward_risk}:1 reward:risk, the break-even win rate is ${edgeMath.breakeven_win_rate_pct}%; the stated plan sits below it before costs.`,
        fix: "Re-check the arithmetic, raise the payoff or win rate, or do not trade the plan. After costs it is worse.",
        guide_refs: ["cost-and-capacity", "prop-firm-math"],
      });
    } else if (edgeMath.gross_expectancy_R < 0.08) {
      add({
        id: "thin_edge",
        severity: "high",
        title: `Gross edge is thin: ${edgeMath.gross_expectancy_R}R per trade`,
        evidence: `win rate ${edgeMath.win_rate_pct}% / ${edgeMath.reward_risk}:1 => ${edgeMath.gross_expectancy_R}R gross`,
        why: `Break-even win rate is ${edgeMath.breakeven_win_rate_pct}%. A thin gross edge is easily erased by commissions, spread and slippage; average trade should be at least 2–3x round-trip cost.`,
        fix: "Model the real round-trip cost in R; require average trade >= 2–3x cost and re-test OOS; if it fails, reject rather than tune.",
        guide_refs: ["cost-and-capacity"],
      });
    }
  }

  // ---- Matched prior art ----
  const hits: SearchHit[] = plan.length >= 3 ? searchIndex(index, plan, { limit: 5, types: ["failure"] }) : [];
  const matchedPriorArt = hits
    .filter((h) => h.item.type === "failure")
    .map((h) => {
      const it = h.item;
      if (it.type !== "failure") return null;
      return {
        id: it.id,
        title: it.title,
        verdict: it.verdict,
        one_liner: it.one_liner,
        score: Number(h.score.toFixed(3)),
        matched_terms: h.matchedTerms,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  // ---- Recommended reading ----
  const guideSet = new Set<string>();
  for (const f of findings) for (const g of f.guide_refs ?? []) guideSet.add(g);
  for (const h of hits) if (h.item.type === "guide" && guideSet.size < 6) guideSet.add(h.item.id);
  const reading = Array.from(guideSet).slice(0, 6);
  if (!reading.includes("validation-protocol")) reading.unshift("validation-protocol");
  if (!reading.includes("look-ahead-audit") && findings.some((f) => f.id.includes("lookahead"))) reading.unshift("look-ahead-audit");

  // ---- Questions ----
  const q = new Set<string>();
  if (!hasCosts) q.add("What is the real round-trip cost per trade (commission + spread + slippage + fees), in R or points?");
  if (!hasOos) q.add("What is the out-of-sample period, and was it untouched while choosing parameters?");
  if (!hasStop) q.add("What is the exact stop or invalidation rule, and what happens if price gaps through it?");
  if (!hasSizing) q.add("How much of the account is risked per trade, per day, and in total? What is the max drawdown limit?");
  if (!hasScope) q.add("Which market(s), timeframe, session window, date range and sample size?");
  if (!hasPre) q.add("What result would falsify this hypothesis, and what is the pre-registered pass/fail gate?");
  if (!hasMulti) q.add("How many variants/parameters were tested before this one was chosen?");
  if (hasProp) q.add("Which exact firm rules apply (trailing vs fixed max loss, daily loss limit, consistency, payout cap, fees)?");
  if (q.size === 0) q.add("What is the largest known drawdown, and what happens in a gap-through-stop scenario?");
  for (const item of q) questions.push(item);

  // ---- Must fix ----
  const ordered = [...findings].sort((a, b) => SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity]);
  for (const f of ordered) {
    if (f.severity === "critical" || f.severity === "high") mustFix.push(f.fix);
    if (mustFix.length >= 6) break;
  }

  // ---- Score ----
  let risk = 45;
  for (const f of findings) risk += SEVERITY_WEIGHT[f.severity];
  if (hasStop) risk -= 8;
  if (hasCosts) risk -= 8;
  if (hasOos) risk -= 10;
  if (hasSizing) risk -= 8;
  if (hasPre) risk -= 5;
  if (hasMulti) risk -= 5;
  if (hasScope) risk -= 4;
  if (hasProp) risk -= 3;
  // Any critical finding means "do not risk money": keep the score consistent
  // with that verdict even when other positives are present.
  if (findings.some((f) => f.severity === "critical")) risk = Math.max(risk, 75);
  risk = Math.max(5, Math.min(99, Math.round(risk)));

  const criticalCount = findings.filter((f) => f.severity === "critical").length;
  const highCount = findings.filter((f) => f.severity === "high").length;
  let verdict: AuditResult["verdict"];
  if (tooShort) verdict = "insufficient_input";
  else if (criticalCount > 0 || risk >= 70) verdict = "stop_high_risk";
  else if (risk >= 40 || highCount > 0) verdict = "fix_before_risking_money";
  else verdict = "plausible_verify_forward";

  const summary =
    verdict === "insufficient_input"
      ? "The plan is too brief to audit. Here are the questions to ask before evaluating it."
      : verdict === "stop_high_risk"
        ? `High risk: ${criticalCount} critical and ${findings.filter((f) => f.severity === "high").length} high-severity issue(s) found. Do not risk money yet.`
        : verdict === "fix_before_risking_money"
          ? "Material gaps found. The plan can be researched further, but fix these before risking money."
          : "No critical red flags found in the text. That does not prove an edge — verify with OOS data, real costs and a small forward test.";

  return {
    verdict,
    risk_score: risk,
    summary,
    findings: ordered,
    passed_checks: passed,
    must_fix: mustFix,
    questions_to_answer: questions,
    edge_math: edgeMath ?? undefined,
    matched_prior_art: matchedPriorArt,
    recommended_reading: reading,
    before_you_trade_checklist: [
      "Written hypothesis + falsification rule (pre-registration) before the next test",
      "Out-of-sample / walk-forward result, net of realistic round-trip costs",
      "Sample size and confidence interval; multiple-testing correction (n_tests, DSR/PBO or permutation)",
      "Hard stop / invalidation rule, position sizing and daily loss limit",
      "Prop-firm rules simulated exactly (trailing MLL, DLL, consistency, fees, payout cap, gap risk)",
      "Paper/forward test for at least 30–60 trading days before real size",
      "Journal every trade and review weekly; stop trading on pre-defined kill criteria",
    ],
    disclaimer: DISCLAIMER,
  };
}
