
# ============================================
# MLOps Project Repository Initialization
# ============================================

# Define the project root directory
$Root = "D:\Protifolo\MLOPS"

Write-Host "Initializing MLOps Project..." -ForegroundColor Cyan

# Create the main MLOPS directory if it doesn't exist
if (-Not (Test-Path $Root)) {
    New-Item -ItemType Directory -Path $Root | Out-Null
    Write-Host "Created project root: $Root" -ForegroundColor Green
}
else {
    Write-Host "Project root already exists: $Root" -ForegroundColor Yellow
}

# Define project folder structure
$dirs = @(
    "infra",
    "services",
    "scripts",
    "ci",
    "docs",
    "helm",
    "k8s",
    "monitoring",
    "kafka",
    "api",
    "db"
)

# Create project subdirectories
foreach ($d in $dirs) {

    $full = Join-Path $Root $d

    if (-Not (Test-Path $full)) {
        New-Item -ItemType Directory -Path $full | Out-Null
        Write-Host "Created: $full" -ForegroundColor Green
    }
    else {
        Write-Host "Already exists: $full" -ForegroundColor Yellow
    }
}

# Create README.md
$readme = Join-Path $Root "README.md"

if (-Not (Test-Path $readme)) {
@"
# MLOps Platform

## Overview
A modular MLOps platform.

## Project Structure
- infra       : Infrastructure and Docker configuration
- services    : Application services
- scripts     : Automation scripts
- ci          : CI/CD configuration
- docs        : Project documentation
- helm        : Helm charts
- k8s         : Kubernetes manifests
- monitoring  : Monitoring configuration
- kafka       : Kafka configuration
- api         : API services
- db          : Database configuration

"@ | Set-Content $readme -Encoding UTF8

    Write-Host "Created README.md" -ForegroundColor Green
}

# Initialize Git repository
$gitPath = Join-Path $Root ".git"

if (-Not (Test-Path $gitPath)) {
    Push-Location $Root
    git init
    Pop-Location
    Write-Host "Git repository initialized" -ForegroundColor Green
}
else {
    Write-Host "Git repository already initialized" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "MLOps Project Setup Completed Successfully!" -ForegroundColor Cyan
Write-Host "Project Location: $Root" -ForegroundColor Green
