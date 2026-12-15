# Stop the stable-URL demo started by start-stable.ps1.
$root = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $root ".live\stable-pids.json"
if (Test-Path $pidFile) {
  $p = Get-Content $pidFile -Raw | ConvertFrom-Json
  foreach ($id in @($p.server, $p.loop, $p.watchdog)) {
    if ($id) {
      $proc = Get-Process -Id ([int]$id) -ErrorAction SilentlyContinue
      if ($proc) {
        $expected = if ($id -eq $p.server) { "node" } else { "powershell" }
        if ($proc.ProcessName -eq $expected) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue; Write-Host "stopped $expected pid=$($proc.Id)" }
      }
    }
  }
}
Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'id_ed25519_srvus' -or $_.CommandLine -match 'srv\.us' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; Write-Host "stopped ssh pid=$($_.ProcessId)" }
Write-Host "stopped stable demo."
