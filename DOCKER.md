# 🐳 School App mit Docker

Komplettes Setup mit **Docker Compose** für:
- ✅ PostgreSQL 16 (Datenbank)
- ✅ Quarkus Backend (Java 21)
- ✅ pgAdmin (Database UI)

---

## 🚀 Quick Start

### Voraussetzungen
- Docker Desktop installiert ([Download](https://www.docker.com/products/docker-desktop))
- Git (optional)

### 1️⃣ Backend kompilieren
```powershell
# Set Java/Maven environment
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21'
$env:MAVEN_HOME = 'C:\Program Files\maven\apache-maven-3.9.9'
$env:PATH = "$env:MAVEN_HOME\bin;$env:JAVA_HOME\bin;$env:PATH"

# Build JAR
mvn clean install -DskipTests
```

### 2️⃣ Docker Compose starten
```powershell
# Alle Dienste starten
docker-compose up -d

# Logs anschauen
docker-compose logs -f backend
```

### 3️⃣ Services erreichen
| Service | URL | Credentials |
|---------|-----|------------|
| Backend API | http://localhost:8082 | - |
| Web Dashboard | http://localhost:8082/dashboard.html | - |
| pgAdmin | http://localhost:5050 | admin@example.com / admin |
| Database | localhost:5432 | postgres / madil3 |

---

## 📋 API Endpoints

```bash
# Alle Studenten abrufen
curl http://localhost:8082/students

# Neuen Studenten erstellen
curl -X POST http://localhost:8082/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Max Müller","email":"max@example.com","klasse":"11A"}'

# Studenten aktualisieren
curl -X PUT http://localhost:8082/students/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Max Schmidt","email":"max.s@example.com","klasse":"11B"}'

# Studenten löschen
curl -X DELETE http://localhost:8082/students/1
```

---

## 🛠️ Docker Commands

```bash
# Container starten
docker-compose up -d

# Container stoppen
docker-compose down

# Alle Logs
docker-compose logs

# Nur Backend Logs
docker-compose logs -f backend

# Container neu starten
docker-compose restart backend

# Datenbank neu initialisieren
docker-compose down -v  # Löscht auch Volumes
docker-compose up -d
```

---

## 📁 Struktur

```
docker-compose.yml      # Services: PostgreSQL, Backend, pgAdmin
Dockerfile             # Multi-stage Build für Quarkus
.dockerignore          # Ignorieren von lokalen Dateien
docker-start.ps1       # Start-Script (PowerShell)
init.sql              # Datenbank-Initialisierung
```

---

## 🔧 Anpassungen

### Ports ändern
In `docker-compose.yml`:
```yaml
services:
  backend:
    ports:
      - "8080:8082"  # HOST:CONTAINER
```

### Environment Variablen
```yaml
environment:
  QUARKUS_DATASOURCE_PASSWORD: "neues_passwort"
  QUARKUS_HTTP_PORT: 8082
```

### Persistente Daten
PostgreSQL Daten bleiben in Docker Volume `postgres_data` erhalten, auch nach `down`.

---

## 🐛 Troubleshooting

**Port bereits in Verwendung:**
```bash
# Port 8082 prüfen
netstat -ano | findstr :8082

# Anderen Port verwenden
docker-compose.yml: ports: ["8080:8082"]
```

**PostgreSQL verbindet nicht:**
```bash
# Logs prüfen
docker-compose logs postgres

# DB Health prüfen
docker-compose exec postgres psql -U postgres -d school_db -c "SELECT 1"
```

**Backend startet nicht:**
```bash
docker-compose logs backend
# meist: Database verbindung oder Kompilierungsfehler
```

---

## 📚 Weiterführende Ressourcen

- [Quarkus Docs](https://quarkus.io)
- [Docker Compose Docs](https://docs.docker.com/compose)
- [PostgreSQL Docs](https://www.postgresql.org/docs)
