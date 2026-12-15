# syntax=docker/dockerfile:1
# Quant Graveyard — MCP + x402 prior-art API
# Build:  docker build -t quant-graveyard .
# Run:    docker run --rm -p 4020:4020 --env-file .env quant-graveyard
# Full KB: by default the repo contains only the free sample. To bake in the
# full knowledge base, place content/kb.json in the build context (it is copied
# by `COPY content/ ./content/`). Alternatively set KB_JSON_B64 at runtime.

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
# Copies public-sample.json (always) and content/kb.json (if present in context).
# Raw cards/guides/templates and aliases are excluded by .dockerignore.
COPY content ./content
RUN mkdir -p /app/data && chown -R node:node /app
USER node
EXPOSE 4020
ENV PORT=4020 \
    DATA_DIR=/app/data \
    KB_PATH=/app/content/kb.json
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4020/healthz >/dev/null 2>&1 || exit 1
CMD ["node", "dist/index.js"]
