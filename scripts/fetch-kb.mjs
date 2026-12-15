#!/usr/bin/env node
// Fetch the private knowledge base into the container at startup.
// Used by the Hugging Face Spaces deployment: the Space repo is public code,
// while the KB lives in a PRIVATE HF dataset and is pulled with the HF_TOKEN
// Space secret. Set KB_SOURCE_URL and KB_PATH.
import fs from "node:fs";
import path from "node:path";

const dest = process.env.KB_PATH || "/tmp/kb.json";
const url = process.env.KB_SOURCE_URL || "";
if (!url) {
  console.error("[fetch-kb] KB_SOURCE_URL is not set; cannot fetch the private KB.");
  process.exit(1);
}
try {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 100_000) {
    console.log(`[fetch-kb] KB already present at ${dest} (${fs.statSync(dest).size} bytes).`);
    process.exit(0);
  }
} catch { /* ignore */ }

const headers = {};
if (process.env.HF_TOKEN) headers.Authorization = `Bearer ${process.env.HF_TOKEN}`;
const r = await fetch(url, { headers, redirect: "follow" });
if (!r.ok) {
  console.error(`[fetch-kb] fetch failed: HTTP ${r.status} ${r.statusText}`);
  process.exit(1);
}
const buf = Buffer.from(await r.arrayBuffer());
if (buf.length < 10_000) {
  console.error(`[fetch-kb] downloaded KB is too small (${buf.length} bytes); refusing to start with a broken KB.`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, buf);
console.log(`[fetch-kb] wrote ${dest} (${buf.length} bytes).`);
