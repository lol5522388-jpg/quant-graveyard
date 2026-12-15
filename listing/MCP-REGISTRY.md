# Listing kit — Official MCP Registry

**Channel:** [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io) — the official Model Context Protocol server registry (preview; breaking changes or data resets possible).
**Priority:** **#1.** It is the upstream that Glama, PulseMCP (when it reopens), and other aggregators import from; it is the cleanest first listing for a remote-only server.
**Asset status:** `server.json` is ready (`listing/server.json`).
**Submission status:** ❌ **not submitted.** Blocked on: public HTTPS MCP endpoint (hosting), GitHub auth/repo, final public URL. See `SUBMISSION-STATUS.md`.
**Owner action required:** GitHub account `lol5522388-jpg` (OAuth login or token), hosted URL, public repo push.
**Last researched:** 2026-12-15 (registry `v1.8.31`, published 2026-12-14).

---

## 1. What it is and why it matters

The official MCP Registry is a vendor-neutral index of MCP servers. It is the canonical first step for discovery: its docs say publishing to it is "the best first step" and aggregators ingest from it (Glama syncs Streamable HTTP endpoints from the registry hourly; PulseMCP auto-picks up from the registry when it reopens).

Key facts (verify at submission time):

- **Preview status:** the registry is in preview; data resets or breaking changes may occur before GA. Don't treat a listing as permanent until GA.
- **Remote-only is supported.** A server with only `remotes` needs no `packages` entry; package ownership verification does not apply. `server.json` must include a `remotes` entry and may omit `packages`.
- **The remote URL must be publicly accessible.** The registry verifies **namespace ownership** (GitHub/DNS/HTTP), **not** that you control the remote URL. Use a domain you control if you want the name to reflect the domain.
- **Transport:** Streamable HTTP is the recommended transport; SSE is deprecated — publish only a `streamable-http` remote (our `/mcp`). (Legacy SSE is a runtime feature of our server, not a separate registry entry.)
- **Name format:** with GitHub auth, the name **MUST** be `io.github.<username>/<server>` or `io.github.<org>/<server>`. With domain auth, reverse-DNS `com.example/<server>`.
- **Schema constraints (from `server.schema.json`, `2025-12-11`):**
  - `name` required, 3–200 chars, pattern `^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$`, exactly one `/`.
  - `description` required, 1–100 chars. **Our 83-char description fits.**
  - `title` optional, ≤100 chars.
  - `version` required; semver recommended; ranges (`^`, `~`, `x`, `latest`) rejected.
  - `remotes[]`: `type` (`"streamable-http"` | `"sse"`) + `url` (must start `http://` or `https://`; no whitespace). Optional `headers`, `variables`.
  - `repository` optional (recommended for transparency): `{ "url": ..., "source": "github" }`.
  - `websiteUrl` optional, format URI.
  - `icons` optional (HTTPS URL, MIME types png/jpeg/svg/webp).
- **GitHub auth** grants the `io.github.<username>/*` namespace. GitHub OAuth via `mcp-publisher login github`; token/OIDC for CI.
- **DNS/HTTP auth** proves domain ownership for names like `com.example/*`. Only needed if you want a domain-based name instead of `io.github.lol5522388-jpg/*`; it requires owning the domain and publishing a TXT or well-known proof. Not required for launch.
- **Publishing is not a PR to the registry repo.** Adding `server.json` or a server directory to `modelcontextprotocol/registry` does not publish it; use `mcp-publisher` from your own project.

Sources: [Quickstart: Publish a Server](https://modelcontextprotocol.io/registry/quickstart), [Publishing Remote Servers](https://modelcontextprotocol.io/registry/remote-servers), [Authentication](https://modelcontextprotocol.io/registry/authentication), [GitHub Actions](https://modelcontextprotocol.io/registry/github-actions), [server.schema.json](https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json), [registry README](https://github.com/modelcontextprotocol/registry), [registry releases](https://github.com/modelcontextprotocol/registry/releases) (v1.8.31, 2026-12-14).

---

## 2. Ready-to-publish asset

File: [`server.json`](./server.json)

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.lol5522388-jpg/quant-graveyard",
  "title": "Quant Graveyard",
  "description": "Prior-art knowledge API for quant research: failure cards, guides, and plan audits.",
  "version": "1.0.0",
  "repository": {
    "url": "https://github.com/lol5522388-jpg/quant-graveyard",
    "source": "github"
  },
  "websiteUrl": "https://YOUR-DOMAIN.example",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://YOUR-DOMAIN.example/mcp"
    }
  ]
}
```

**Replace before publishing:**

| Placeholder | Replace with |
|---|---|
| `https://YOUR-DOMAIN.example` (`websiteUrl`) | Real public landing URL, e.g. `https://quantgraveyard.example` |
| `https://YOUR-DOMAIN.example/mcp` (`remotes[0].url`) | Real public MCP endpoint, e.g. `https://quantgraveyard.example/mcp` |
| `repository.url` | Keep if `lol5522388-jpg/quant-graveyard` is public at publish time; **remove the `repository` object** if the repo is still private (do not publish a dead link) |
| `version` | `1.0.0` for launch; bump for every content/server release and republish (see §6) |

**Optional additions after assets exist:**

- `"icons": [{ "src": "https://…/icon.png", "mimeType": "image/png", "sizes": ["512x512"] }]` — `src` must be HTTPS.
- `"websiteUrl"` should point to the landing page (not the repo).
- Do **not** add a `packages` entry unless/until an npm package (e.g. the stdio bridge `quant-graveyard-mcp`) is published; remote-only does not need one. If a package is added later, package ownership verification (npm provenance/namespace) applies — see [Package Types](https://modelcontextprotocol.io/registry/package-types).

**Pre-publish checks:**

- [ ] `name` is exactly `io.github.lol5522388-jpg/quant-graveyard`; authenticated as `lol5522388-jpg` (or a GitHub org that owns it — not applicable here).
- [ ] `description` ≤100 chars (ours is 83).
- [ ] `remotes[0].url` is the real `/mcp` URL, HTTPS, publicly reachable **without** auth for `initialize`/`tools/list` (our free tools + paid tool list must be visible; paid calls can return a payment challenge).
- [ ] `server.json` is valid JSON, in the current working directory when running `mcp-publisher publish` (or pass `--file` if supported; verify `mcp-publisher --help`).
- [ ] Public URL is final (not localhost, not a preview deployment, not a tunnel). The listing tells clients where to connect; changing it later requires update/re-publish.
- [ ] `version` is a real version, not `latest` or a range.

---

## 3. Prerequisites

| Prerequisite | Who | Status |
|---|---|---|
| Public HTTPS MCP endpoint at `…/mcp` (Streamable HTTP), `initialize` + `tools/list` work anonymously | Lead (hosting) + owner (domain) | ❌ not yet |
| GitHub account `lol5522388-jpg` access for `mcp-publisher login github` | Owner | ❌ needs login |
| Public repo `lol5522388-jpg/quant-graveyard` (recommended; needed if using `repository`) | Lead/owner | ❌ not pushed |
| Final `PUBLIC_BASE_URL` / custom domain | Owner/Lead | ❌ TBD |
| `mcp-publisher` binary (Windows/macOS/Linux) | Lead/owner | can download now |
| Base Sepolia/mainnet payment tested (so paid tools work after listing) | Lead | ❌ not yet |

**No package, no Docker, no npm, no CDP account is required for this registry entry.** (The paid tools need x402/facilitator separately; see `X402-AGENTIC-MARKET.md` and `X402SCAN.md`.)

---

## 4. Exact steps

### 4.1 Windows (owner machine)

```powershell
# 1. Download the publisher (v1.8.31 asset names; check https://github.com/modelcontextprotocol/registry/releases/latest for newer)
$dir = "$env:USERPROFILE\mcp-publisher"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
Invoke-WebRequest -Uri "https://github.com/modelcontextprotocol/registry/releases/download/v1.8.31/mcp-publisher_windows_amd64.tar.gz" -OutFile "$dir\mcp-publisher.tar.gz"
tar -xzf "$dir\mcp-publisher.tar.gz" -C $dir
# The archive contains mcp-publisher.exe (verify with: Get-ChildItem $dir)

# 2. Put the filled server.json in a working directory and cd there
cd C:\path\to\quant-graveyard\listing
# (ensure server.json has real URL + version)

# 3. Authenticate (opens GitHub OAuth in browser)
& "$dir\mcp-publisher.exe" login github

# 4. Publish
& "$dir\mcp-publisher.exe" publish
```

Notes:
- `tar` on Windows 10/11 is `bsdtar` and handles `.tar.gz`; if unavailable, use 7-Zip and extract to the folder.
- If `login github` does not work non-interactively, use the GitHub Actions flow (§5) or check `mcp-publisher --help` for a token flag (the GitHub Actions docs show `mcp-publisher login github --token ${{ secrets.MCP_GITHUB_TOKEN }}`).
- Do **not** commit the publisher binary or any token; `.gitignore` it.

### 4.2 macOS / Linux

```bash
# Linux amd64 example (swap darwin/linux + arm64 if needed)
curl -fsSL "https://github.com/modelcontextprotocol/registry/releases/download/v1.8.31/mcp-publisher_linux_amd64.tar.gz" | tar xz mcp-publisher
chmod +x mcp-publisher

cd /path/to/quant-graveyard/listing   # filled server.json here
./mcp-publisher login github
./mcp-publisher publish
```

(Version pin: use `releases/latest` or the current tag; `v1.8.31` is current as of 2026-12-14. `brew install mcp-publisher` is mentioned in some guides — verify the tap/formula is current before using.)

### 4.3 Verify the listing

After `publish` succeeds, verify via the registry API and the website. Exact paths can change (preview); verify with `https://registry.modelcontextprotocol.io/docs`:

```bash
# Search (v0 API; the README uses /v0/servers, older posts use /v0.1/servers — try both, verify)
curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=quant-graveyard" | head -c 2000
curl -s "https://registry.modelcontextprotocol.io/v0.1/servers?search=quant-graveyard" | head -c 2000

# Or the server page pattern (verify current URL):
# https://registry.modelcontextprotocol.io/servers/io.github.lol5522388-jpg/quant-graveyard
```

Also confirm:

- [ ] `remotes[0].type == "streamable-http"` and the URL is correct.
- [ ] Glama picks it up within its hourly sync (see `MCP-DIRECTORIES.md` §Glama). If it does not appear after a few hours, claim/submit the connector directly.
- [ ] PulseMCP picks it up **when it reopens** (currently paused since 2026-09-03).
- [ ] The MCP endpoint in the listing passes a client connection test (MCP Inspector / Glama Inspector / `claude mcp add`).

### 4.4 What to write in the repo (supporting the listing)

- `README.md`: product one-liner, live URL, MCP endpoint, free preview/sample, pricing, tool list, exclusions/disclaimer, link to `llms.txt` / `for-ai-agents.md`, license. Glama and other directories read the README.
- `AGENTS.md` at repo root: how an agent should use the server/repo (short).
- `llms.txt` and `for-ai-agents.md` served at the public URL (Linked from the README/landing).
- GitHub topics: `mcp`, `mcp-server`, `x402`, `agent-payments`, `quant`, `quantitative-finance`, `backtesting`, `trading`, `llm-tools`, `usdc`, `base`.
- `glama.json` (optional): only needed for claiming/org maintenance; see Glama kit.

---

## 5. Optional: publish from GitHub Actions

For repeatable releases (recommended once the repo is public). Pattern adapted from the [GitHub Actions docs](https://modelcontextprotocol.io/registry/github-actions): download `mcp-publisher`, authenticate with a GitHub token, then publish. The docs show:

```yaml
# excerpt; verify current action versions and auth flags
- name: Download and verify mcp-publisher
  run: |
    curl -fsSL "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_linux_amd64.tar.gz" | tar xz mcp-publisher
    chmod +x mcp-publisher

- name: Authenticate to MCP Registry
  run: ./mcp-publisher login github --token ${{ secrets.MCP_GITHUB_TOKEN }}

- name: Publish server to MCP Registry
  run: ./mcp-publisher publish
```

Notes:
- The registry also supports **GitHub OIDC** for Actions (see docs); OIDC avoids a long-lived token. Verify the current recommended setup in [GitHub Actions](https://modelcontextprotocol.io/registry/github-actions).
- Store the token as a repository secret; never put it in `server.json` or logs.
- Bump `version` in `server.json` before each publish; re-publishing the same version may be rejected or no-op.

---

## 6. Updating the listing

1. Change content/server version (semver) and bump `"version"` in `server.json`.
2. If the endpoint/domain changed, update `remotes[0].url` / `websiteUrl` in the same release.
3. Re-run `mcp-publisher publish` (or let CI publish on tag).
4. Re-check Glama (hourly sync) and other aggregators; some mirror only on their own cadence.
5. Update `SUBMISSION-STATUS.md` with the date, version, and listing URL.

Do not delete/recreate the name casually; stable names are the identity consumers use. If the repo name changes, the name stays `io.github.lol5522388-jpg/quant-graveyard` as long as the GitHub account matches.

---

## 7. Gotchas

- **Preview resets:** the registry may reset or change data before GA; keep `server.json` in the repo as the source of truth so you can republish.
- **Namespace mismatch:** `"Name not in your namespace"` means you authenticated with a different GitHub account (or used a domain name with GitHub auth). Log in as `lol5522388-jpg`, or use DNS/HTTP auth for a domain namespace.
- **The registry does not verify the URL.** A passing publish does not mean the endpoint works. Test `initialize`/`tools/list` from a real MCP client before and after.
- **SSE is deprecated.** Don't list `/sse` as the primary remote; use `streamable-http` at `/mcp`. Legacy SSE clients can be documented separately.
- **Freezing the version:** `version` ranges and `latest` are rejected; use a concrete version.
- **Description length:** >100 chars fails schema validation. Keep the 83-char description or another ≤100 one.
- **Repo URL:** don't list a private/nonexistent repo; remove `repository` until public.
- **Do not** open a PR to `modelcontextprotocol/registry` to publish; it won't list the server.
- **Availability requirement:** consumers and Glama health-check the endpoint; if `/mcp` is down, the listing looks broken. Keep hosting reliable and monitor.
- **Registry `remotes` headers/variables:** we need none (no auth for the handshake). If paid tools require auth in the future, headers/variables are supported, but do not put secrets in `server.json`.

---

## 8. Status summary

| Item | State |
|---|---|
| `server.json` | ✅ ready (`listing/server.json`) |
| Description ≤100 chars, name format, schema | ✅ checked |
| Public `/mcp` endpoint | ❌ needs hosting (Lead) + domain (owner) |
| GitHub auth / repo | ❌ needs owner login + repo push |
| Submission | ❌ not submitted |
| Verification | ❌ pending publish |
| Next action | Fill `server.json` placeholders → `mcp-publisher login github` → `publish` → verify → update `SUBMISSION-STATUS.md` |

**Do not claim the registry listing is live until `publish` succeeds and the server page/API shows it.**
