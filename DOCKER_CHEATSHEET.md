# 🐳 Docker Compose - Cheat Sheet

## 🚀 Häufigste Befehle

### Starten
```bash
# Alle Services im Hintergrund starten
docker-compose up -d

# Alle Services und Logs anzeigen
docker-compose up

# Einzelnen Service starten
docker-compose up keycloak -d
docker-compose up postgres -d
docker-compose up backend -d
```

### Status
```bash
# Alle Services & Status anzeigen
docker-compose ps

# Logs aller Services
docker-compose logs

# Logs von einzelnem Service
docker-compose logs keycloak -f
docker-compose logs backend -f
docker-compose logs postgres -f

# Nur die letzten 100 Zeilen
docker-compose logs --tail=100 backend
```

### Stoppen & Management
```bash
# Alle Services stoppen (behalten Daten)
docker-compose stop

# Alle Services stoppen und entfernen (behalten Daten wegen Volumes)
docker-compose down

# Alles löschen inklusive Volumes (WARNUNG: Datenbank wird gelöscht!)
docker-compose down -v

# Services neu starten
docker-compose restart
docker-compose restart backend

# Container entfernen (vorher stop)
docker-compose rm
```

### Debugging
```bash
# In Container reinschauen
docker-compose exec postgres psql -U postgres -d school_db
docker-compose exec keycloak bash
docker-compose exec backend bash

# Container neustarten mit Debug-Ausgabe
docker-compose up keycloak --force-recreate

# Einzelnen Container löschen und neu buildren
docker-compose up --force-recreate backend
docker-compose up --build backend
```

### Build & Compilation
```bash
# Backend neu compilieren
docker-compose build backend

# Frontend neu bauen
docker-compose build frontend

# Alles neu bauen
docker-compose build

# Ohne Cache bauen (erzwingt komplette Rekompilierung)
docker-compose build --no-cache backend
```

---

## 🔗 URLs nach docker-compose up

```
Keycloak Admin:  http://localhost:8080/admin          (admin/admin123)
Backend API:     http://localhost:8082                (Keycloak Token required)
Frontend:        http://localhost:3000 or :3001       (Keycloak Login)
pgAdmin:         http://localhost:5050                (admin@example.com/admin)
PostgreSQL:      localhost:5432                       (postgres/madil3)
```

---

## 💾 Datenbank Management

### PostgreSQL Commands
```bash
# In PostgreSQL Container gehen
docker-compose exec postgres psql -U postgres

# Datenbank auflisten
\l

# Verbindung zu school_db
\c school_db

# Alle Tabellen anzeigen
\dt

# SQL Query ausführen
SELECT * FROM student;

# Exit
\q
```

### Dump & Restore
```bash
# Backup erstellen
docker-compose exec postgres pg_dump -U postgres school_db > backup.sql

# Backup einspielen
docker-compose exec -T postgres psql -U postgres school_db < backup.sql
```

---

## 🧹 Cleanup Szenarien

### Szenario 1: "Alles zurücksetzen"
```bash
# Alles stoppen & löschen, Daten löschen
docker-compose down -v
docker-compose up -d
# → Fresh start, leere Datenbank
```

### Szenario 2: "Nur Backend neu compilieren"
```bash
docker-compose build --no-cache backend
docker-compose up -d backend
# → Backend wird komplett neu gebaut
```

### Szenario 3: "Keycloak Fehler beheben"
```bash
docker-compose down -v  # -v = Volumes löschen (Keycloak DB reset!)
docker-compose up -d keycloak
# Warte bis healthy (ca. 30s)
# → Keycloak mit default Daten
```

### Szenario 4: "Schnell testen ohne Verlust"
```bash
docker-compose stop
# ... Testing ...
docker-compose start
# → Alles bleibt erhalten, schneller Start
```

---

## 📊 Monitoring & Troubleshooting

### Network prüfen
```bash
# Docker network anschauen
docker network ls
docker network inspect school_network

# Verbindung zwischen Containern testen
docker-compose exec backend ping postgres
docker-compose exec backend curl -i http://keycloak:8080/health
```

### Resource Usage
```bash
# CPU & Memory Verbrauch
docker stats

# Einzelnen Container anschauen
docker stats school_app_backend
```

### Image Management
```bash
# Alle Images anzeigen
docker images | grep school

# Unused Images löschen
docker image prune

# Ganzes System bereinigen (WARNUNG!)
docker system prune -a -v
```

---

## 🔐 Environment Variables

**Übersetzen von .env zu docker-compose:**

```bash
# Docker compose lädt automatisch .env Datei
# Datei muss im gleichen Verzeichnis sein

# .env Beispiel:
DB_PASSWORD=mydatabasepassword
KEYCLOAK_ADMIN_PASSWORD=myadminpassword

# docker-compose.yml Verwendung:
environment:
  POSTGRES_PASSWORD: ${DB_PASSWORD}
  KEYCLOAK_ADMIN_PASSWORD: ${KEYCLOAK_ADMIN_PASSWORD}
```

---

## 🎯 Workflow-Beispiele

### Development Workflow
```bash
# 1. Starten
docker-compose up -d

# 2. Backend Code ändern & kompilieren
cd src && mvn clean install
docker-compose build backend
docker-compose restart backend

# 3. Logs checken
docker-compose logs -f backend

# 4. Tests durchführen
docker-compose exec backend mvn test

# 5. Wenn fertig
docker-compose down
```

### Production Deployment
```bash
# 1. Test
docker-compose build
docker-compose up
# ... testen ...

# 2. Production starten (detached)
docker-compose up -d

# 3. Health checken
docker-compose ps

# 4. Backups
docker-compose exec postgres pg_dump -U postgres school_db > prod-backup.sql

# 5. Monitoring
docker stats
docker-compose logs -f
```

---

## ⚠️ Häufige Fehler

### "Address already in use"
```bash
# Port 8080 ist bereits belegt
# Lösung: Port in docker-compose.yml ändern oder:
docker ps  # Siehe wer den Port belegt
docker kill <container-id>
```

### "Cannot connect to database"
```bash
# Backend kann nicht zu PostgreSQL connecten
# Lösung:
docker-compose logs postgres  # Status checken
docker-compose restart postgres
sleep 10  # Warte bis DB ready ist
docker-compose restart backend
```

### "Keycloak stuck on startup"
```bash
# Keycloak Container lädt nicht richtig
# Lösung:
docker-compose down -v keycloak
docker-compose up -d keycloak
docker-compose logs -f keycloak  # Warte auf "ready to accept connections"
```

### "Out of memory"
```bash
# Container hat nicht genug RAM
# Lösung in docker-compose.yml:
environment:
  JAVA_OPTS: "-Xmx1024m"  # Erhöhe von 512m auf 1024m
docker-compose up --force-recreate
```

---

## 📋 Quick Reference Matrix

| Was | Command |
|-----|---------|
| Alles starten | `docker-compose up -d` |
| Logs sehen | `docker-compose logs -f` |
| In Container gehen | `docker-compose exec backend bash` |
| Alles stoppen | `docker-compose stop` |
| Alles neu starten | `docker-compose restart` |
| Backend neu bauen | `docker-compose build --no-cache backend` |
| DB Backup | `docker-compose exec postgres pg_dump -U postgres school_db > backup.sql` |
| Alles löschen | `docker-compose down -v` |
| Health Status | `docker-compose ps` |

---

**Tipp:** Speichere die wichtigsten Befehle in einer lokalen Alias-Datei!
```bash
alias dcu="docker-compose up -d"
alias dcd="docker-compose down"
alias dcl="docker-compose logs -f"
alias dcs="docker-compose ps"
```

