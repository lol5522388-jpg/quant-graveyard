# Keep the local API alive (srv.us tunnel reconnect is handled by srvus-loop.ps1).
# Checks /healthz every 20s; if it is down, restarts `node dist/index.js`.
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
while ($true) {
  $healthy = $false
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:4020/healthz" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    if ($r.StatusCode -eq 200) { $healthy = $true }
  } catch { }
  if (-not $healthy) {
    try {
      Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
        Where-Object { $_.CommandLine -match 'dist[\\/]index\.js' } |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
      Start-Sleep -Seconds 2
      Start-Process -FilePath "node" -ArgumentList "dist/index.js" -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $root "live.out.log") -RedirectStandardError (Join-Path $root "live.err.log")
    } catch { }
  }
  Start-Sleep -Seconds 20
}
