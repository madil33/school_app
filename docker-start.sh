#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════════
# SCHOOL APP - DOCKER COMPOSE QUICK START
# ═══════════════════════════════════════════════════════════════════════════════

# 🚀 Starten
echo "🚀 Starte School App mit Keycloak OIDC..."
docker-compose up -d

echo ""
echo "✅ Services werden gestartet..."
echo ""
echo "📋 SERVICE ÜBERSICHT:"
echo "  🐘 PostgreSQL:    localhost:5432  (postgres / madil3)"
echo "  🔑 Keycloak:      localhost:8080  (admin / admin123)"
echo "  🚀 Backend:       localhost:8082  (Quarkus)"
echo "  ⚛️  Frontend:      localhost:3000  (React)"
echo "  📊 pgAdmin:       localhost:5050  (admin@example.com / admin)"
echo ""
echo "⏳ Warte auf Services..."
sleep 10

# Logs anschauen
echo ""
echo "📝 LOGS:"
echo ""
docker-compose logs -f
