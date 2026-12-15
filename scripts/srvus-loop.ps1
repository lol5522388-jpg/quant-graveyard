# Keep a stable srv.us tunnel alive (same SSH key => same public URL).
# Public URL: https://ib4djbdiywb554ym7t4qdrw43i.srv.us  (derived from the key below)
# This is still a tunnel through this PC + srv.us; it is not a cloud host.
$key = Join-Path $env:USERPROFILE ".ssh\id_ed25519_srvus"
if (-not (Test-Path $key)) { Write-Error "missing srv.us SSH key: $key"; exit 1 }
while ($true) {
  & ssh -i $key -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes -R 1:localhost:4020 srv.us
  Start-Sleep -Seconds 3
}
