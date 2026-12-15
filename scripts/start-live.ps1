# Start the public demo: a public HTTPS tunnel + Quant Graveyard API.
# Tries Cloudflare quick tunnel first; falls back to Serveo SSH if Cloudflare is
# rate-limited (429). Both are EPHEMERAL tunnels with no uptime guarantee and a
# URL that changes on restart. For a permanent listing use a stable host
# (Render/Fly/VPS) and a custom domain; do not publish this URL as the final one.
#
# Usage (from products/quant-graveyard):
#   powershell -ExecutionPolicy Bypass -File scripts\start-live.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\start-live.ps1 -Port 4020
#
# Prerequisites: dist/index.js built (`npm run build`), content/kb.json compiled
# (`node scripts/compile-kb.mjs`), node on PATH, cloudflared or ssh on PATH, and a
# local .env with PAY_TO_ADDRESS / FACILITATOR_URL / CONTACT_EMAIL.
param(
  [int]$Port = 4020,
  [int]$WaitSeconds = 25
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$liveDir = Join-Path $root ".live"
New-Item -ItemType Directory -Force -Path $liveDir | Out-Null
$pidFile = Join-Path $liveDir "pids.json"

if (-not (Test-Path (Join-Path $root "dist\index.js"))) {
  throw "dist/index.js missing. Run: npm.cmd run build"
}
if (-not (Test-Path (Join-Path $root "content\kb.json"))) {
  throw "content/kb.json missing. Run: node scripts/compile-kb.mjs"
}

$old = $null
if (Test-Path $pidFile) {
  try { $old = Get-Content $pidFile -Raw | ConvertFrom-Json } catch { }
}
Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'dist[\\/]index\.js' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

function Stop-Old {
  if ($old) {
    foreach ($id in @($old.tunnel, $old.server)) {
      if ($id) { Stop-Process -Id ([int]$id) -Force -ErrorAction SilentlyContinue }
    }
    Start-Sleep -Milliseconds 800
  }
}

# 1) Try Cloudflare quick tunnel. Do not stop the old tunnel until the new one is ready.
$url = $null; $tunnelPid = $null; $kind = $null
$cfOut = Join-Path $root "cf.out.log"; $cfErr = Join-Path $root "cf.err.log"
Remove-Item $cfOut, $cfErr -ErrorAction SilentlyContinue
try {
  $tunnel = Start-Process -FilePath "cloudflared" `
    -ArgumentList "tunnel", "--url", "http://127.0.0.1:$Port", "--no-autoupdate" `
    -PassThru -WindowStyle Hidden -RedirectStandardOutput $cfOut -RedirectStandardError $cfErr
  for ($i = 0; $i -lt $WaitSeconds; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Path $cfErr) {
      $m = Select-String -Path $cfErr -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue | Select-Object -Last 1
      if ($m) { $url = $m.Matches[0].Value; $tunnelPid = $tunnel.Id; $kind = "cloudflared"; break }
      if (Select-String -Path $cfErr -Pattern '429|provisioning failed' -Quiet -ErrorAction SilentlyContinue) { break }
    }
  }
  if (-not $url) { Stop-Process -Id $tunnel.Id -Force -ErrorAction SilentlyContinue }
} catch { }

# 2) Fallback: Serveo SSH reverse tunnel (no account; URL contains this host's IP).
if (-not $url -and (Get-Command ssh -ErrorAction SilentlyContinue)) {
  $sOut = Join-Path $root "serveo.out.log"; $sErr = Join-Path $root "serveo.err.log"
  Remove-Item $sOut, $sErr -ErrorAction SilentlyContinue
  try {
    $ssh = Start-Process -FilePath "ssh" `
      -ArgumentList "-o", "StrictHostKeyChecking=no", "-o", "ServerAliveInterval=30", "-o", "ExitOnForwardFailure=yes", "-R", "80:localhost:$Port", "serveo.net" `
      -PassThru -WindowStyle Hidden -RedirectStandardOutput $sOut -RedirectStandardError $sErr
    for ($i = 0; $i -lt 25; $i++) {
      Start-Sleep -Seconds 1
      $m = Select-String -Path $sOut, $sErr -Pattern 'https://[a-z0-9.-]+\.serveousercontent\.com' -ErrorAction SilentlyContinue | Select-Object -First 1
      if ($m) { $url = $m.Matches[0].Value; $tunnelPid = $ssh.Id; $kind = "serveo-ssh"; break }
    }
    if (-not $url) { Stop-Process -Id $ssh.Id -Force -ErrorAction SilentlyContinue }
  } catch { }
}

if (-not $url) {
  throw "No tunnel URL (Cloudflare quick tunnel may be rate-limited; Serveo failed). Old instance was left running. Check cf.err.log / serveo.err.log."
}

# 3) New tunnel is ready. Stop the old instance, then point the app at the new URL.
Stop-Old
$envFile = Join-Path $root ".env"
if (-not (Test-Path $envFile)) { throw ".env missing; copy .env.example and fill PAY_TO_ADDRESS / FACILITATOR_URL / CONTACT_EMAIL." }
$envText = Get-Content $envFile -Raw
if ($envText -match '(?m)^PUBLIC_BASE_URL=') {
  $envText = [regex]::Replace($envText, '(?m)^PUBLIC_BASE_URL=.*$', "PUBLIC_BASE_URL=$url")
} else {
  $envText += "`nPUBLIC_BASE_URL=$url`n"
}
Set-Content -Path $envFile -Value $envText -Encoding UTF8
Set-Content -Path (Join-Path $root "live-url.txt") -Value $url -Encoding ASCII

$srvOut = Join-Path $root "live.out.log"; $srvErr = Join-Path $root "live.err.log"
Remove-Item $srvOut, $srvErr -ErrorAction SilentlyContinue
$server = Start-Process -FilePath "node" -ArgumentList "dist/index.js" `
  -PassThru -WindowStyle Hidden -RedirectStandardOutput $srvOut -RedirectStandardError $srvErr

@{
  tunnel = $tunnelPid
  tunnel_kind = $kind
  server = $server.Id
  url = $url
  started_at = (Get-Date).ToString("o")
} | ConvertTo-Json | Set-Content -Path $pidFile -Encoding UTF8

# 4) Wait for the public endpoint to answer.
$ok = $false
for ($i = 0; $i -lt $WaitSeconds; $i++) {
  Start-Sleep -Seconds 1
  try {
    $r = Invoke-WebRequest -Uri "$url/healthz" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    if ($r.StatusCode -eq 200) { $ok = $true; break }
  } catch { }
}
Write-Host "tunnel: $kind pid=$tunnelPid  server pid=$($server.Id)"
Write-Host "public URL: $url"
if ($ok) {
  Write-Host "healthz: OK"
  Write-Host "landing:  $url/"
  Write-Host "MCP:      $url/mcp"
  Write-Host "OpenAPI:  $url/openapi.json"
  Write-Host "NOTE: ephemeral tunnel ($kind). Machine must stay on; URL changes on restart."
  Write-Host "      Do NOT publish this URL to MCP Registry / x402 directories as the final endpoint."
} else {
  Write-Host "healthz: NOT READY yet. Check live.out.log / live.err.log."
  exit 1
}
