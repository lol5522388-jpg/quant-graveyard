import "dotenv/config";

export interface AppConfig {
  port: number;
  publicBaseUrl: string;
  paymentMode: "x402" | "free";
  payTo: string;
  network: string;
  facilitatorUrl: string;
  facilitatorToken?: string;
  dataDir: string;
  trustProxy: boolean;
  freeRatePerMinute: number;
  nodeEnv: string;
  adminToken?: string;
  contactEmail?: string;
}

function envBool(name: string, def: boolean): boolean {
  const v = process.env[name];
  if (v === undefined) return def;
  return ["1", "true", "yes", "on"].includes(v.toLowerCase());
}

export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV || "development";
  const port = Number(process.env.PORT || 4020);
  const paymentMode = (process.env.PAYMENT_MODE || "x402").toLowerCase() === "free" ? "free" : "x402";
  const network = process.env.PAYMENT_NETWORK || "eip155:8453";
  const payTo = (process.env.PAY_TO_ADDRESS || process.env.EVM_ADDRESS || "").trim();
  const defaultFacilitator = network === "eip155:84532" ? "https://x402.org/facilitator" : "https://facilitator.payai.network";
  const facilitatorUrl = process.env.FACILITATOR_URL || defaultFacilitator;
  const publicBaseUrl = (process.env.PUBLIC_BASE_URL || `http://localhost:${port}`).replace(/\/+$/, "");
  const dataDir = process.env.DATA_DIR || "data";
  const freeRatePerMinute = Number(process.env.FREE_RATE_PER_MINUTE || 60);

  if (paymentMode === "x402") {
    if (!/^0x[a-fA-F0-9]{40}$/.test(payTo)) {
      throw new Error(
        "PAY_TO_ADDRESS (or EVM_ADDRESS) must be a 0x-prefixed 40-hex EVM address when PAYMENT_MODE=x402. " +
          "For a local content-only preview run with PAYMENT_MODE=free (never use free in production).",
      );
    }
  }

  return {
    port,
    publicBaseUrl,
    paymentMode,
    payTo,
    network,
    facilitatorUrl,
    facilitatorToken: process.env.FACILITATOR_TOKEN || process.env.FACILITATOR_BEARER_TOKEN,
    dataDir,
    trustProxy: envBool("TRUST_PROXY", nodeEnv === "production"),
    freeRatePerMinute,
    nodeEnv,
    adminToken: process.env.ADMIN_TOKEN,
    contactEmail: process.env.CONTACT_EMAIL || undefined,
  };
}

export const NETWORKS: Record<string, string> = {
  "eip155:8453": "Base mainnet (USDC)",
  "eip155:84532": "Base Sepolia testnet (USDC)",
};
