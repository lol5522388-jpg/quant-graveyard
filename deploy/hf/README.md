---
title: Quant Graveyard
emoji: 🪦
colorFrom: gray
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# Quant Graveyard

Prior-art knowledge API for AI quant agents: 30 failure cards, 11 playbooks, 7 templates, exposed as an MCP server + x402 pay-per-call HTTP API.

- Landing: https://lol5522388-quant-graveyard.hf.space/
- MCP: https://lol5522388-quant-graveyard.hf.space/mcp
- OpenAPI: https://lol5522388-quant-graveyard.hf.space/openapi.json
- Free: catalog, preview, sample, agent kit.
- Paid (USDC on Base via x402): search $0.01, card/template $0.01, playbook $0.02, prior_art_check $0.03, audit_trading_plan $0.03, bundle $0.25.

Research/education only, not financial advice. Live and forward-tested strategies are excluded. No audited live payout record is claimed.

The public Space repo contains code only. The full knowledge base is pulled at container start from a private HF dataset via the Space's `HF_TOKEN` secret and `KB_SOURCE_URL` variable.
