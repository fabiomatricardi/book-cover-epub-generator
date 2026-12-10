param(
  [switch]$Build
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw 'Node.js is required. Install it from https://nodejs.org and try again.'
}

if (-not (Test-Path 'node_modules')) {
  Write-Host 'Installing dependencies (first run only)...' -ForegroundColor Yellow
  npm install
}

if ($Build) {
  Write-Host 'Building production bundle...' -ForegroundColor Yellow
  npm run build
  Write-Host 'Starting preview at http://localhost:4173' -ForegroundColor Green
  npm run preview -- --port 4173
} else {
  Write-Host 'Starting Cover Studio at http://localhost:5173' -ForegroundColor Green
  npm run dev
}
