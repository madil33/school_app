#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════════
# SCHOOL APP - DOCKER DEPLOYMENT SCRIPT
# ═══════════════════════════════════════════════════════════════════════════════

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
}

print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Main Script
print_header "SCHOOL APP - DOCKER DEPLOYMENT"

echo ""
echo "📋 Verfügbare Befehle:"
echo "  build   - Baue alle Docker Images"
echo "  start   - Starte alle Services"
echo "  up      - Build + Start (Standard)"
echo "  stop    - Stoppe alle Services"
echo "  down    - Stoppe & entferne Container"
echo "  logs    - Zeige Logs"
echo "  ps      - Status aller Services"
echo "  clean   - Entferne Volumes & Daten"
echo ""

# Default command
COMMAND=${1:-up}

case "$COMMAND" in
    build)
        print_status "Baue Docker Images..."
        docker-compose build --no-cache
        print_status "Build komplett!"
        ;;
    
    start)
        print_status "Starte Services..."
        docker-compose up -d
        sleep 5
        echo ""
        print_header "DEPLOYMENT ERFOLGREICH"
        echo ""
        echo -e "${GREEN}🎉 Alle Services laufen jetzt!${NC}"
        echo ""
        echo "📋 URLs:"
        echo "  🔑 Keycloak Admin:  ${YELLOW}http://localhost:8080/admin${NC}  (admin / admin123)"
        echo "  🚀 Backend API:     ${YELLOW}http://localhost:8082${NC}       (Keycloak protected)"
        echo "  ⚛️  Frontend App:    ${YELLOW}http://localhost:3000${NC}        (React App)"
        echo "  📊 pgAdmin:         ${YELLOW}http://localhost:5050${NC}        (admin@example.com / admin)"
        echo ""
        echo "⏳ Warte bis alle Services healthy sind..."
        sleep 10
        docker-compose ps
        ;;
    
    up)
        print_status "Build Docker Images..."
        docker-compose build
        print_status "Starte Services..."
        docker-compose up -d
        sleep 5
        echo ""
        print_header "DEPLOYMENT ERFOLGREICH"
        echo ""
        echo -e "${GREEN}🎉 Alle Services laufen jetzt!${NC}"
        echo ""
        echo "📋 URLs:"
        echo "  🔑 Keycloak Admin:  ${YELLOW}http://localhost:8080/admin${NC}  (admin / admin123)"
        echo "  🚀 Backend API:     ${YELLOW}http://localhost:8082${NC}       (Keycloak protected)"
        echo "  ⚛️  Frontend App:    ${YELLOW}http://localhost:3000${NC}        (React App)"
        echo "  📊 pgAdmin:         ${YELLOW}http://localhost:5050${NC}        (admin@example.com / admin)"
        echo ""
        echo "⏳ Warte bis alle Services healthy sind..."
        sleep 10
        docker-compose ps
        ;;
    
    stop)
        print_status "Stoppe Services..."
        docker-compose stop
        print_status "Services gestoppt"
        ;;
    
    down)
        print_status "Stoppe & entferne Container..."
        docker-compose down
        print_status "Done"
        ;;
    
    logs)
        echo "Zeige Logs (Ctrl+C zum Beenden)..."
        docker-compose logs -f
        ;;
    
    ps)
        echo "Service Status:"
        docker-compose ps
        ;;
    
    clean)
        print_warning "Dies werden ALLE Daten gelöscht (inklusive Datenbank)!"
        read -p "Sicher? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            docker-compose down -v
            print_status "Volumes gelöscht"
        else
            print_status "Abgebrochen"
        fi
        ;;
    
    *)
        print_error "Unbekannter Befehl: $COMMAND"
        exit 1
        ;;
esac

echo ""
