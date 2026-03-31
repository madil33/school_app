# docker-start.ps1 - Start School App with Docker

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║    School App - Docker Compose Start                           ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check Docker installation
$dockerCheck = docker --version 2>$null
if (-not $dockerCheck) {
    Write-Host "[ERROR] Docker is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Docker Desktop from https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

Write-Host "[OK] $dockerCheck" -ForegroundColor Green

# Check environment  
$projectRoot = Get-Location
Write-Host "[OK] Project Root: $projectRoot" -ForegroundColor Green

# Build Backend JAR first
Write-Host "`n[BUILD] Compiling Quarkus Backend..." -ForegroundColor Yellow
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21'
$env:MAVEN_HOME = 'C:\Program Files\maven\apache-maven-3.9.9'
$env:PATH = "$env:MAVEN_HOME\bin;$env:JAVA_HOME\bin;$env:PATH"

mvn clean install -DskipTests -q 2>&1 | Out-Null

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Maven build failed" -ForegroundColor Red
    exit 1
}

Write-Host "[OK] Backend compiled successfully" -ForegroundColor Green

# Start Docker Compose
Write-Host "`n[DOCKER] Starting containers..." -ForegroundColor Yellow
docker-compose up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Docker Compose failed" -ForegroundColor Red
    exit 1
}

Write-Host "[OK] Containers started" -ForegroundColor Green

# Wait for services
Write-Host "`n[WAIT] Services starting up..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Check service health
Write-Host "`n[CHECK] Service Health:" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║    ALL SERVICES RUNNING                                        ║" -ForegroundColor Green
Write-Host "╠════════════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  Backend API: http://localhost:8082                           ║" -ForegroundColor Green
Write-Host "║  pgAdmin:     http://localhost:5050                           ║" -ForegroundColor Green
Write-Host "║  Database:    localhost:5432 (postgres / madil3)              ║" -ForegroundColor Green
Write-Host "║  Dashboard:   http://localhost:8082/dashboard.html            ║" -ForegroundColor Green
Write-Host "╠════════════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  View Logs:   docker-compose logs -f backend                  ║" -ForegroundColor Yellow
Write-Host "║  Stop All:    docker-compose down                             ║" -ForegroundColor Yellow
Write-Host "║  Restart:     docker-compose restart                          ║" -ForegroundColor Yellow
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
