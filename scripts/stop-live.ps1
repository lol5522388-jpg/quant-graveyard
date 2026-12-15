# Stop the local live demo (API + tunnel) started by start-live.ps1.
$root = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $root ".live\pids.json"
if (-not (Test-Path $pidFile)) { Write-Host "No .live\pids.json; nothing to stop."; exit 0 }
$pids = Get-Content $pidFile -Raw | ConvertFrom-Json
$targets = @(
  @{ id = $pids.server; names = @("node") },
  @{ id = $pids.tunnel; names = @("cloudflared", "ssh") }
)
foreach ($t in $targets) {
  if (-not $t.id) { continue }
  $p = Get-Process -Id ([int]$t.id) -ErrorAction SilentlyContinue
  if ($p) {
    if ($t.names -contains $p.ProcessName) {
      Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
      Write-Host "stopped $($p.ProcessName) pid=$($p.Id)"
    } else {
      Write-Host "skip pid=$($p.Id) (process is $($p.ProcessName), not $($t.names -join '/'))"
    }
  }
}
Write-Host "stopped."
