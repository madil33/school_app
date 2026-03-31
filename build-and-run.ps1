#!/bin/bash
# build-and-run.ps1 - School App Build und Start Script

# Environment Setup
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21'
$env:MAVEN_HOME = 'C:\Program Files\maven\apache-maven-3.9.9'
$env:PATH = "$env:MAVEN_HOME\bin;$env:JAVA_HOME\bin;$env:PATH"

$projectRoot = 'C:\Users\vedde\workspace\school_app'
cd $projectRoot

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  School App - Build & Start Environment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Dependencies
Write-Host "[CHECK] Java:" -ForegroundColor Yellow
java -version 2>&1 | Select-Object -First 1

Write-Host "[CHECK] Maven:" -ForegroundColor Yellow
mvn --version | Select-Object -First 1

Write-Host "[CHECK] Node/npm (für React):" -ForegroundColor Yellow
npm --version 2>$null | Out-String -NoNewline

Write-Host "`n"

# Build Backend
Write-Host "[BUILD] Backend with Quarkus..." -ForegroundColor Green
mvn clean install -DskipTests -q 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Backend built successfully`n" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Backend build failed" -ForegroundColor Red
    exit 1
}

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Ready to Run" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend: mvn quarkus:dev (http://localhost:8082)"
Write-Host "Frontend (React): npm install && npm run dev (react-frontend/)"
Write-Host "Frontend (HTML): http://localhost:8082/dashboard.html"
Write-Host ""
Write-Host "Database: PostgreSQL auf localhost:5432"
Write-Host "Init Script: init.sql"
Write-Host ""
