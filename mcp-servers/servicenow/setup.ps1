# One-time setup. Run from this folder:
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Install-IfMissing($command, $package, $label) {
  if (Get-Command $command -ErrorAction SilentlyContinue) { return }
  Write-Host "$label not found. Installing it..." -ForegroundColor Yellow
  winget install --id $package -e --accept-source-agreements --accept-package-agreements
  Write-Host "Close this window, open a new PowerShell, and run setup.ps1 again." -ForegroundColor Yellow
  exit 0
}

Install-IfMissing "node" "OpenJS.NodeJS.LTS" "Node.js"
Install-IfMissing "devtunnel" "Microsoft.devtunnel" "Dev Tunnels"

Write-Host "Installing server packages..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }

if (Test-Path .env) {
  Write-Host ".env already exists. Leaving it as it is."
} else {
  $key = (npm run --silent new-key | Out-String).Trim()
  $text = (Get-Content .env.example -Raw) -replace '(?m)^MCP_API_KEY=\r?$', "MCP_API_KEY=$key"
  [IO.File]::WriteAllText((Join-Path $PSScriptRoot ".env"), $text)
  Write-Host "Created .env with a new API key. Fill in the ServiceNow values and save." -ForegroundColor Yellow
  Start-Process notepad .env -Wait
}
Write-Host "Setup done. Next, run start.ps1" -ForegroundColor Green
