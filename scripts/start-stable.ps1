# Start the stable-URL demo: local API + persistent srv.us tunnel (same SSH key => same URL).
# URL: https://ib4djbdiywb554ym7t4qdrw43i.srv.us
# This still depends on this PC staying on and srv.us being up. For a true cloud host,
# deploy the Dockerfile/Render blueprint to Render/Fly/VPS with a custom domain.
# Usage: powershell -ExecutionPolicy Bypass -File scripts\start-stable.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$liveDir = Join-Path $root ".live"
New-Item -ItemType Directory -Force -Path $liveDir | Out-Null
$pidFile = Join-Path $liveDir "stable-pids.json"
$url = "https://ib4djbdiywb554ym7t4qdrw43i.srv.us"

if (-not (Test-Path (Join-Path $root "dist\index.js"))) { throw "dist/index.js missing. Run: npm.cmd run build" }
if (-not (Test-Path (Join-Path $root "content\kb.json"))) { throw "content/kb.json missing. Run: node scripts/compile-kb.mjs" }
if (-not (Test-Path (Join-Path $env:USERPROFILE ".ssh\id_ed25519_srvus"))) { throw "missing ~/.ssh/id_ed25519_srvus (the stable srv.us key)" }

# Stop a previous stable instance.
if (Test-Path $pidFile) {
  try {
    $old = Get-Content $pidFile -Raw | ConvertFrom-Json
    foreach ($id in @($old.server, $old.loop, $old.watchdog)) { if ($id) { Stop-Process -Id ([int]$id) -Force -ErrorAction SilentlyContinue } }
  } catch { }
}
Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'dist[\\/]index\.js' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Get-NetTCPConnection -LocalPort 4020 -State Listen -ErrorAction SilentlyContinue |
  ForEach-Object { if ($_.OwningProcess) { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }
Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'id_ed25519_srvus' -or $_.CommandLine -match 'srv\.us' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Milliseconds 800

# Point the app at the stable URL.
$envFile = Join-Path $root ".env"
if (Test-Path $envFile) {
  $t = Get-Content $envFile -Raw
  $t = [regex]::Replace($t, '(?m)^PUBLIC_BASE_URL=.*$', "PUBLIC_BASE_URL=$url")
  Set-Content -Path $envFile -Value $t -Encoding ASCII
}
Set-Content -Path (Join-Path $root "live-url.txt") -Value $url -Encoding ASCII

# API.
$srvOut = Join-Path $root "live.out.log"; $srvErr = Join-Path $root "live.err.log"
Remove-Item $srvOut, $srvErr -ErrorAction SilentlyContinue
$server = Start-Process -FilePath "node" -ArgumentList "dist/index.js" -PassThru -WindowStyle Hidden -RedirectStandardOutput $srvOut -RedirectStandardError $srvErr
Start-Sleep -Seconds 2

# Tunnel keep-alive loop.
$loop = Start-Process -FilePath "powershell" -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", (Join-Path $root "scripts\srvus-loop.ps1") -PassThru -WindowStyle Hidden
# API watchdog (restarts node if /healthz stops answering).
$watchdog = Start-Process -FilePath "powershell" -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", (Join-Path $root "scripts\watchdog.ps1") -PassThru -WindowStyle Hidden

@{
  server = $server.Id
  loop = $loop.Id
  watchdog = $watchdog.Id
  url = $url
  kind = "srv.us"
  started_at = (Get-Date).ToString("o")
} | ConvertTo-Json | Set-Content -Path $pidFile -Encoding ASCII

$ok = $false
for ($i = 0; $i -lt 20; $i++) {
  Start-Sleep -Seconds 2
  try {
    $r = Invoke-WebRequest -Uri "$url/healthz" -UseBasicParsing -TimeoutSec 6 -ErrorAction Stop
    if ($r.StatusCode -eq 200) { $ok = $true; break }
  } catch { }
}
Write-Host "API pid=$($server.Id)  tunnel-loop pid=$($loop.Id)  watchdog pid=$($watchdog.Id)"
Write-Host "stable URL: $url"
if ($ok) {
  Write-Host "healthz: OK"
  Write-Host "landing: $url/  |  MCP: $url/mcp  |  OpenAPI: $url/openapi.json"
  Write-Host "NOTE: still a tunnel through this PC + srv.us; the URL is stable across reconnects because the SSH key is fixed."
} else {
  Write-Host "healthz: NOT READY yet. Check live.out.log / live.err.log."
  exit 1
}
