# Starts the server and a test tunnel in two windows, then checks them.
#   powershell -ExecutionPolicy Bypass -File .\start.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (-not (Test-Path .env)) { throw "Run setup.ps1 first." }

$settings = @{}
Get-Content .env | Where-Object { $_ -match '^\s*([A-Z_]+)=(.*)$' } | ForEach-Object { $settings[$matches[1]] = $matches[2].Trim() }
$port = if ($settings.PORT) { $settings.PORT } else { "3000" }

devtunnel user show
if ($LASTEXITCODE -ne 0) { devtunnel user login }

# The tunnel is created once and reused, so your address stays the same.
$idFile = Join-Path $PSScriptRoot ".tunnel-id"
if (-not (Test-Path $idFile)) {
  $name = "cowork-snow-" + [guid]::NewGuid().ToString("N").Substring(0, 8)
  devtunnel create $name
  if ($LASTEXITCODE -ne 0) { throw "Couldn't create the tunnel." }
  devtunnel port create $name -p $port --protocol http
  devtunnel access create $name -p $port --anonymous
  [IO.File]::WriteAllText($idFile, $name)
}
$tunnel = (Get-Content $idFile -Raw).Trim()

Start-Process powershell -WorkingDirectory $PSScriptRoot -ArgumentList "-NoExit", "-Command", "npm start"
Start-Sleep -Seconds 4
Start-Process powershell -ArgumentList "-NoExit", "-Command", "devtunnel host $tunnel"

Write-Host "Checking the ServiceNow sign-in..." -ForegroundColor Cyan
try {
  Invoke-RestMethod "http://localhost:$port/check" -Headers @{ "x-api-key" = $settings.MCP_API_KEY } | Format-List
} catch {
  Write-Host "Not connected yet. Read the message in the server window." -ForegroundColor Red
}
Write-Host "Your https address is shown in the tunnel window. Keep both windows open." -ForegroundColor Green
