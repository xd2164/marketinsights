# Refresh Artificial Analysis data, rebuild dashboard, and open it in the browser.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/refresh-and-open-dashboard.ps1
# Optional: set ARTIFICIAL_ANALYSIS_API_KEY in .env or env to download fresh data first.

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host "=== Artificial Analysis: refresh and open dashboard ===" -ForegroundColor Cyan

# 1) Optional: download fresh data (if API key is set)
$apiKey = $env:ARTIFICIAL_ANALYSIS_API_KEY
if ($apiKey) {
  Write-Host "Downloading fresh data (API key set)..." -ForegroundColor Yellow
  try {
    & node scripts/download-artificial-analysis.js 2>&1
    if ($LASTEXITCODE -ne 0) { Write-Host "Download had errors; continuing with existing data." -ForegroundColor Yellow }
  } catch {
    Write-Host "Download skipped (e.g. node not in PATH); using existing data." -ForegroundColor Yellow
  }
} else {
  Write-Host "Skipping download (no ARTIFICIAL_ANALYSIS_API_KEY). Using existing data in data/artificial-analysis/" -ForegroundColor Gray
}

# 2) Build standalone dashboard HTML
Write-Host "Building dashboard HTML..." -ForegroundColor Yellow
& powershell -ExecutionPolicy Bypass -File (Join-Path $root "scripts\build-standalone.ps1")
if ($LASTEXITCODE -ne 0) { throw "Build failed." }

# 3) Open dashboard in default browser
$dashboardPath = (Join-Path $root "public\artificial-analysis-dashboard.html")
$dashboardPath = (Resolve-Path $dashboardPath -ErrorAction SilentlyContinue).Path
if (-not $dashboardPath) { $dashboardPath = Join-Path $root "public\artificial-analysis-dashboard.html" }
Write-Host "Opening: $dashboardPath" -ForegroundColor Green
Start-Process $dashboardPath

Write-Host "Done. Dashboard should have opened in your browser." -ForegroundColor Green
