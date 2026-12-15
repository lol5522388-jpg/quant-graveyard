# Content pack

This folder holds the research content that powers Quant Graveyard.

## What is committed publicly
- `public-sample.json` — the free sample (one failure card, a guide excerpt, one template). It is intentionally public and may be redistributed as-is with the content license notice.
- This README.

## What is private (not in the public repo)
- `cards/*.json` — 30 failure cards
- `guides/*.json` — 11 playbooks
- `templates/*.json` — 7 templates
- `aliases.json` — search/prior-art synonym map
- `kb.json` — compiled knowledge base (generated)

The full pack is licensed for commercial use via the API, not for redistribution. Keep it out of the public repository; inject it at deploy time via `KB_PATH` or `KB_JSON_B64`.

## Build

```bash
# with the private pack present
npm run kb:compile     # -> content/kb.json (30 cards / 11 guides / 7 templates)
npm run kb:validate
npm run kb:leakscan

# without the private pack (public/demo clone)
npm run kb:compile     # -> demo kb.json from public-sample.json (1/1/1)
```

`compile-kb.mjs` strips internal fields (`_source_files`, etc.), writes `meta`/counts, and regenerates `public-sample.json` from the private pack. If you edit the private content, always re-run it and `npm test`.

## Schema + curation rules
See `SPEC.md` in the private workspace (not committed). In short:
- Failure card: `id, type:"failure", title, category, verdict, one_liner, hypothesis, scope, evidence[], sample?, cost_model, why_it_failed[], lessons[], what_to_test_instead[], pitfalls[], tags[], source, evidence_tier, confidence, last_verified, ai_hint`.
- Guide: `id, type:"guide", title, category, one_liner, tldr[], estimated_minutes, content (markdown), checklist[], ai_hint, tags[], related[], source, confidence, last_verified`.
- Template: `id, type:"template", title, category, one_liner, description, content (markdown), variables[], ai_hint, tags[], related[], source, last_verified`.

## Sanitization
Live/forward-tested strategies and their rules/parameters, account numbers, personal data, keys/tokens, emails, IPs and local paths are excluded. `scripts/leak-scan.mjs` is the gate; it must pass with zero error-level findings before publishing. Warnings for public CME symbols (e.g. `MGC`) are expected and reviewed by QA.
