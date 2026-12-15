import { loadConfig } from "./config.js";
import { NETWORKS } from "./config.js";
import { loadKB } from "./kb.js";
import { createPaymentRuntime } from "./payments.js";
import { createApp } from "./app.js";
import { PRODUCT } from "./product.js";

async function main() {
  const cfg = loadConfig();
  const { kb } = loadKB();
  const runtime = await createPaymentRuntime(cfg);
  const app = createApp(cfg, runtime);
  const server = app.listen(cfg.port, () => {
    const base = cfg.publicBaseUrl;
    console.log(`\n${PRODUCT.name} v${PRODUCT.version} — ${PRODUCT.tagline}`);
    console.log(`  listening:   http://localhost:${cfg.port}  (public: ${base})`);
    console.log(`  content:     ${kb.cards.length} failure cards, ${kb.guides.length} playbooks, ${kb.templates.length} templates`);
    console.log(`  payment:     mode=${cfg.paymentMode} network=${cfg.network} (${NETWORKS[cfg.network] ?? "custom"}) payTo=${cfg.payTo || "(none)"}`);
    if (runtime.enabled) {
      console.log(`  facilitator: ${cfg.facilitatorUrl}`);
    } else {
      console.log("  WARNING: PAYMENT_MODE=free — paid routes are unlocked. Use only for local preview; never deploy in this mode.");
    }
    console.log(`  storefront:  ${base}/`);
    console.log(`  API docs:    ${base}/llms.txt  |  ${base}/openapi.json  |  ${base}/for-ai-agents.md`);
    console.log(`  MCP:         ${base}/mcp (Streamable HTTP)  |  ${base}/sse (legacy SSE)`);
    console.log(`  free teaser: ${base}/api/v1/catalog  |  ${base}/api/v1/preview?q=opening%20range%20breakout\n`);
  });

  const shutdown = (signal: string) => {
    console.log(`\n[${signal}] shutting down...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("Failed to start Quant Graveyard:", err?.message || err);
  process.exit(1);
});
