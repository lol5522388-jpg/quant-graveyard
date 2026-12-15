import fs from "node:fs";
import path from "node:path";

export interface PaidEvent {
  ts: string;
  source: "http" | "mcp";
  path?: string;
  tool?: string;
  ref?: string;
  payer?: string;
  transaction?: string;
  network?: string;
  price?: string;
}

function eventsPath(dataDir: string): string {
  return path.join(dataDir, "paid-events.jsonl");
}

export function appendPaidEvent(dataDir: string, evt: Omit<PaidEvent, "ts">): void {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const line = JSON.stringify({ ts: new Date().toISOString(), ...evt });
    fs.appendFileSync(eventsPath(dataDir), line + "\n", "utf8");
  } catch (err) {
    console.error("[logger] failed to append paid event:", (err as Error).message);
  }
}

export function readPaidEvents(dataDir: string, limit = 5000): PaidEvent[] {
  try {
    const raw = fs.readFileSync(eventsPath(dataDir), "utf8").trim();
    if (!raw) return [];
    const lines = raw.split(/\r?\n/).filter(Boolean);
    return lines.slice(-limit).map((l) => {
      try {
        return JSON.parse(l) as PaidEvent;
      } catch {
        return null;
      }
    }).filter((x): x is PaidEvent => x !== null);
  } catch {
    return [];
  }
}

export function paidStats(dataDir: string): Record<string, unknown> {
  const events = readPaidEvents(dataDir);
  const byTool: Record<string, number> = {};
  const byRef: Record<string, number> = {};
  for (const e of events) {
    const key = e.tool || e.path || "unknown";
    byTool[key] = (byTool[key] || 0) + 1;
    if (e.ref) byRef[e.ref] = (byRef[e.ref] || 0) + 1;
  }
  return {
    total_paid_events: events.length,
    by_tool: byTool,
    by_ref: byRef,
    last_event_at: events.length ? events[events.length - 1].ts : null,
    note: "Payer/transaction fields are recorded when the x402 settlement response is available.",
  };
}

// Simple in-memory sliding-window rate limiter for free endpoints.
export function createRateLimiter(perMinute: number) {
  const buckets = new Map<string, number[]>();
  return function allow(key: string): { ok: boolean; remaining: number; retryAfterSec: number } {
    if (!perMinute || perMinute <= 0) return { ok: true, remaining: 9999, retryAfterSec: 0 };
    const now = Date.now();
    const windowMs = 60_000;
    const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
    if (arr.length >= perMinute) {
      const oldest = arr[0];
      return { ok: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
    }
    arr.push(now);
    buckets.set(key, arr);
    if (buckets.size > 5000) {
      // best-effort prune
      for (const [k, v] of buckets) {
        if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
      }
    }
    return { ok: true, remaining: perMinute - arr.length, retryAfterSec: 0 };
  };
}
