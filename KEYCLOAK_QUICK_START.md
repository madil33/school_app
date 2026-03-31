# 🔐 Keycloak OIDC Setup - Kurz-Anleitung

## ⚡ Quick Start (5 Minuten)

### 1️⃣ Docker Compose starten
```bash
cd school_app
docker-compose up -d
```

### 2️⃣ Keycloak Admin öffnen
```
http://localhost:8080/admin
Login: admin / admin123
```

### 3️⃣ Realm Importieren
```
1. Admin Console → "Import" (oben rechts)
2. Wähle: keycloak-realm-export.json
3. Import durchführen
```

**Darin enthalten:**
- ✅ Realm: `school-realm`
- ✅ Users: admin, testuser, teacher
- ✅ Clients: school-app (Backend), school-app-frontend (Frontend)
- ✅ Roles: admin, user, teacher, student

### 4️⃣ Services starten
```bash
# Terminal 1: Backend
cd school_app
mvn quarkus:dev

# Terminal 2: Frontend
cd react-frontend
npm run dev
```

### 5️⃣ App öffnen
```
http://localhost:3000
oder
http://localhost:3001

Login: admin / admin123
```

---

## 🔗 Service URLs

| Service | URL | Credentials |
|---------|-----|-------------|
| Keycloak Admin | http://localhost:8080/admin | admin / admin123 |
| Backend API | http://localhost:8082 | Keycloak Token required |
| Frontend | http://localhost:3000 | Keycloak Login |
| pgAdmin | http://localhost:5050 | admin@example.com / admin |
| PostgreSQL | localhost:5432 | postgres / madil3 |

---

## 👤 Test Credentials

```
Admin:
  Username: admin
  Password: admin123

User:
  Username: testuser
  Password: user123

Teacher:
  Username: teacher
  Password: teacher123
```

---

## 🧪 Test API mit Token

```bash
# 1. Login & Token abrufen
TOKEN=$(curl -s \
  -X POST http://localhost:8080/realms/school-realm/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password" \
  -d "client_id=school-app" \
  -d "client_secret=secret" \
  -d "username=admin" \
  -d "password=admin123" | jq -r '.access_token')

echo "Token: $TOKEN"

# 2. API aufrufen mit Token
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8082/students

# 3. Admin Panel testen
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8082/security/admin
```

---

## 🐛 Probleme?

### Keycloak startet nicht
```bash
docker-compose logs keycloak
docker-compose restart keycloak
```

### Backend kann nicht connecten
```bash
# Check docker network
docker network ls
docker ps | grep school
```

### Frontend zeigt Blank Page
```bash
# Browser Console checken (F12)
# Keycloak Init Error?
# Check: http://localhost:8080 erreichbar?
```

### Token Validation Error
```bash
# Backend logs
docker-compose logs backend

# Keycloak realm checken
# Client-ID korrekt?
# Secret korrekt?
```

---

## 📖 Dokumentation

Vollständige Anleitung: siehe [KEYCLOAK_SETUP.md](KEYCLOAK_SETUP.md)

---

## 🎯 Nächste Schritte

- [ ] Realm Import
- [ ] Backend starten
- [ ] Frontend starten
- [ ] Mit admin Login
- [ ] API testen
- [ ] Custom Users hinzufügen
- [ ] Rollen anpassen
- [ ] HTTPS Setup (Produktion)

---

**Status:** ✅ Ready to Deploy  
**Auth Method:** OIDC + JWT  
**Database:** PostgreSQL + Keycloak  
**Stand:** März 2026
