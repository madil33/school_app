# docker-run.sh - School App Docker Startup Script (Linux/Mac)
# Usage: ./docker-run.sh

#!/bin/bash

set -e

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║    School App - Docker Compose Full Stack                      ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Colors  
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}[ERROR] Docker not found${NC}"
    echo "Please install Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo -e "${GREEN}[OK]${NC} Docker installed"

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}[ERROR] Docker Compose not found${NC}"
    exit 1
fi

echo -e "${GREEN}[OK]${NC} Docker Compose installed"

# Build backend if JAR missing
if [ ! -f "target/quarkus-app/quarkus-run.jar" ]; then
    echo -e "${YELLOW}[BUILD]${NC} Backend JAR not found, building..."
    
    if ! command -v mvn &> /dev/null; then
        echo -e "${RED}[ERROR] Maven not found${NC}"
        exit 1
    fi
    
    export JAVA_HOME="/opt/java/openjdk"
    mvn clean install -DskipTests -q
    echo -e "${GREEN}[OK]${NC} Backend built"
fi

# Build frontend if node_modules missing
if [ ! -d "react-frontend/node_modules" ]; then
    echo -e "${YELLOW}[BUILD]${NC} React dependencies not found, installing..."
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}[ERROR] npm not found${NC}"
        exit 1
    fi
    
    cd react-frontend
    npm ci
    cd ..
    echo -e "${GREEN}[OK]${NC} Dependencies installed"
fi

# Start services
echo -e "${YELLOW}[DOCKER]${NC} Starting containers..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Docker Compose failed${NC}"
    exit 1
fi

echo -e "${GREEN}[OK]${NC} Containers started"

# Wait
echo -e "${YELLOW}[WAIT]${NC} Services starting up..."
sleep 5

# Status
echo ""
docker-compose ps

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║    ✅ ALL SERVICES RUNNING                                     ║"
echo "╠════════════════════════════════════════════════════════════════╣"
echo "║  Frontend:    http://localhost:3000                            ║"
echo "║  Backend API: http://localhost:8082                            ║"
echo "║  pgAdmin:     http://localhost:5050                            ║"
echo "║  Database:    localhost:5432 (postgres / madil3)               ║"
echo "╠════════════════════════════════════════════════════════════════╣"
echo "║  View Logs:   docker-compose logs -f                           ║"
echo "║  Stop All:    docker-compose down                              ║"
echo "║  Rebuild:     docker-compose build --no-cache                  ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
