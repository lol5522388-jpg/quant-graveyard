# syntax=docker/dockerfile:1
# Hugging Face Spaces (Docker) build for Quant Graveyard.
# The Space repo is public code; the full KB is fetched at startup from a
# private HF dataset into /tmp/kb.json using the HF_TOKEN Space secret.
# Required Space variables: KB_SOURCE_URL, KB_PATH=/tmp/kb.json, PUBLIC_BASE_URL,
# PAYMENT_MODE=x402, PAYMENT_NETWORK=eip155:8453, PAY_TO_ADDRESS, FACILITATOR_URL,
# CONTACT_EMAIL. Required secret: HF_TOKEN.

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY scripts ./scripts
COPY public ./public
COPY content ./content
RUN mkdir -p /tmp/data && chown -R node:node /app /tmp/data
USER node
EXPOSE 7860
ENV PORT=7860 \
    DATA_DIR=/tmp/data \
    KB_PATH=/tmp/kb.json \
    TRUST_PROXY=1
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=4 \
  CMD wget -qO- http://127.0.0.1:7860/healthz >/dev/null 2>&1 || exit 1
CMD ["sh", "-c", "node scripts/fetch-kb.mjs && node dist/index.js"]
