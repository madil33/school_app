# Keycloak OIDC Integration - Setup Guide

## 🔐 Überblick

Diese Dokumentation beschreibt die **Keycloak OIDC Integration** für die School App mit:
- 🔑 OpenID Connect (OIDC) / OAuth2 Authentication
- 👤 User & Role Management
- 🎯 Role-Based Access Control (RBAC)
- 🔄 Automatic Token Refresh
- 🍪 Session Management

---

## 📦 Architecture

```
┌──────────────────┐
│   React Frontend │
│  (port 3000)     │
└────────┬─────────┘
         │ OIDC Flow
         ▼
┌──────────────────┐
│  Keycloak Server │
│  (port 8080)     │◄─── PostgreSQL
└────────┬─────────┘
         │ JWT Token
         ▼
┌──────────────────┐
│ Quarkus Backend  │ ◄─── Validiert Token
│  (port 8082)     │      gegen Keycloak
└────────┬─────────┘
         │
         ▼
    PostgreSQL
    Database
```

---

## 🚀 Setup & Installation

### 1. Docker Compose Setup

**Starte alle Services:**
```bash
cd school_app
docker-compose up
```

**Services werden gestartet:**
- ✅ PostgreSQL (Port 5432) - Shared Database for App & Keycloak
- ✅ Keycloak (Port 8080) - Identity Provider
- ✅ Quarkus Backend (Port 8082) - OIDC Protected API
- ✅ React Frontend (Port 3000) - OIDC Client
- ✅ pgAdmin (Port 5050) - Database Management

### 2. Keycloak Konfiguration

**Keycloak Admin Console öffnen:**
```
http://localhost:8080/admin
Login: admin / admin123
```

#### A. Realm Import (Automatisch)

Option 1: Mit bereitgestellter Realm Konfiguration
```bash
# Datei keycloak-realm-export.json wird automatisch importiert
# oder manuell:
1. Admin Console öffnen
2. "Import" Button
3. "keycloak-realm-export.json" wählen
4. Import durchführen
```

#### B. Manuelle Realm Erstellung

**Realm erstellen:**
```
1. Admin Console → "Create Realm"
2. Name: "school-realm"
3. Realm Roles hinzufügen:
   - admin (Vollzugriff)
   - user (Normaler Benutzer)
   - teacher (Lehrer)
   - student (Student)
```

**Users erstellen:**

| Username | Password | Roles | Email |
|----------|----------|-------|-------|
| admin | admin123 | admin | admin@school.local |
| testuser | user123 | user | testuser@school.local |
| teacher | teacher123 | teacher, user | teacher@school.local |

**Clients erstellen:**

**Client 1: Backend (`school-app`)**
- Client ID: `school-app`
- Client Secret: `secret`
- Access Type: Confidential
- Standard Flow: ✅
- Direct Access Grants: ✅
- Web Origins: `http://localhost:8082`
- Redirect URIs: `http://localhost:8082/*`

**Client 2: Frontend (`school-app-frontend`)**
- Client ID: `school-app-frontend`
- Client Secret: `secret`
- Access Type: Public ✅ (für SPA wichtig!)
- Standard Flow: ✅
- PKCE: ✅ (S256)
- Web Origins: `http://localhost:3000`, `http://localhost:3001`
- Redirect URIs: `http://localhost:3000/*`, `http://localhost:3001/*`

---

## 🎯 Backend Integration (Quarkus)

### 1. Dependencies

**pom.xml - Keycloak OIDC:**
```xml
<!-- Keycloak OIDC Integration -->
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-oidc</artifactId>
</dependency>
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-keycloak-authorization</artifactId>
</dependency>
```

### 2. Configuration

**application.properties - OIDC:**
```properties
# Keycloak Server URL
quarkus.oidc.auth-server-url=http://localhost:8080/realms/school-realm
quarkus.oidc.client-id=school-app
quarkus.oidc.credentials.secret=secret

# Token Settings
quarkus.oidc.token.principal-claim=preferred_username
quarkus.oidc.token.verify-aud=false

# Token Refresh
quarkus.oidc.token.refresh-token-time-skew=60S
quarkus.oidc.token.refresh-expired=true

# PKCE & Security
quarkus.oidc.authentication.cookies-same-site=strict
```

### 3. API Protection

**Alle Endpoints mit OIDC geschützt:**

```java
@Path("/students")
@Produces(MediaType.APPLICATION_JSON)
@RolesAllowed({"user", "admin"})  // Erfordert Keycloak Token
public class StudentResource {
    
    @GET
    public List<StudentDTO> list() { /* ... */ }
    
    @POST
    @RolesAllowed("admin")  // Nur Admin
    public Response add(@Valid StudentDTO dto) { /* ... */ }
}
```

### 4. Security Resource

**Neue Endpoints für Token-Verifikation:**

```
GET  /security/user          - Aktuelle Benutzer Info
GET  /security/admin         - Admin Panel (admin nur)
GET  /security/verify-token  - Token Verifikation
POST /security/logout        - Logout Signal
```

---

## 🎨 Frontend Integration (React)

### 1. Dependencies

**package.json:**
```json
{
  "dependencies": {
    "keycloak-js": "^23.0.0"
  }
}
```

### 2. Keycloak Service

**`src/services/keycloakService.ts`:**
```typescript
import Keycloak from 'keycloak-js';

// Initialisiere Keycloak mit OIDC Config
const keycloak = new Keycloak({
  url: 'http://localhost:8080',
  realm: 'school-realm',
  clientId: 'school-app-frontend'
});

// Init mit Login erforderlich
await keycloak.init({
  onLoad: 'login-required',
  silentCheckSsoRedirectUri: `${origin}/silent-check-sso.html`,
  flow: 'standard',
  pkceMethod: 'S256'
});
```

### 3. Auth Context

**`src/context/AuthContext.tsx`:**
- Initialisiert Keycloak beim App-Start
- Extrahiert User-Info aus Token
- Managed Authorization Header
- Auto-Token-Refresh

### 4. Login Flow

```
User öffnet App
    ↓
Keycloak Init: Prüfe Session
    ↓
Nicht authentifiziert?
    ↓
Redirect zu Keycloak Login
    ↓
Benutzer gibt Credentials ein
    ↓
Keycloak JWT Token zurück
    ↓
Frontend speichert Token
    ↓
Backend API mit Token aufrufen
```

---

## 🔄 Token Management

### Token Refresh Flow

```
Token Gültig?
    ├─ Ja (> 30s) → Verwende Token
    ├─ Nein (< 30s) → Refresh Token
    │  ├─ Refresh erfolgreich → Neuer Token
    │  └─ Refresh fehlgeschlagen → Redirect zu Login
    └─ Ganz abgelaufen → Redirect zu Login
```

### Auto-Refresh (Frontend)

```typescript
// Keycloak JS Adapter macht das automatisch
await keycloak.updateToken(30);  // Refresh wenn < 30s verbleibend

// Oder manuell im Frontend
setInterval(async () => {
  const refreshed = await keycloak.updateToken(30);
  if (refreshed) {
    // Token wurde aktualisiert
    axios.defaults.headers.common['Authorization'] = 
      `Bearer ${keycloak.token}`;
  }
}, 10000);  // Check alle 10 Sekunden
```

---

## 🧪 Testing

### Test Credentials

```
Admin:
  Username: admin
  Password: admin123
  Roles: admin, default-roles-school-realm

User:
  Username: testuser
  Password: user123
  Roles: user, default-roles-school-realm

Teacher:
  Username: teacher
  Password: teacher123
  Roles: teacher, user, default-roles-school-realm
```

### Test Scenarios

#### 1. Login Flow
```bash
1. Browser: http://localhost:3000
2. Redirect zu Keycloak
3. Login mit admin/admin123
4. Redirect back zu Frontend
5. App verfügbar
```

#### 2. Token Verification
```bash
1. Öffne Browser DevTools
2. Network Tab
3. API Call zu /students
4. Header: Authorization: Bearer <token>
5. Backend validiert gegen Keycloak
```

#### 3. Role-Based Access
```bash
# Mit admin login
POST /students → 200 OK (nur admin darf erstellen)

# Mit testuser login
POST /students → 403 Forbidden (nicht authorized)
GET /students  → 200 OK (alle können lesen)
```

#### 4. Token Expiration
```bash
1. Admin Console → Client Scope → Token Lifespan
2. Setze auf 30 Sekunden
3. Token wird abgelaufen
4. Frontend sollte neu-laden
5. Oder: Auto-Refresh sollte funktionieren
```

---

## 🛡️ Security Features

### Implementiert
- ✅ OAuth2 / OIDC Standard
- ✅ PKCE (Proof Key for Code Exchange)
- ✅ JWT Token Signing
- ✅ Role-Based Access Control (RBAC)
- ✅ Token Refresh Mechanism
- ✅ Auto Token Expiration & Refresh
- ✅ Session Management
- ✅ CORS Protection

### Production Checklist
- [ ] HTTPS enforken (nicht HTTP)
- [ ] Secret Key rotation
- [ ] Token Lifespan anpasssen
- [ ] Session Timeout konfigurieren
- [ ] Rate Limiting auf Login
- [ ] Audit Logging aktivieren
- [ ] Multi-Factor Auth (optional)
- [ ] Environment Secrets (nicht im Code)
- [ ] Realm-Policies definieren
- [ ] User Broker Integration (optional)

---

## 🐛 Troubleshooting

### Problem: "Keycloak initialization failed"
**Ursache:** Keycloak Server läuft nicht
**Lösung:**
```bash
docker-compose ps  # Check ob keycloak running
docker-compose logs keycloak  # Logs checken
docker-compose restart keycloak  # Restart
```

### Problem: "Invalid token" on API calls
**Ursache:** Token nicht validiert gegen Keycloak
**Lösung:**
```bash
1. Admin Console → Realm → Clients → school-app
2. Check "Valid Redirect URIs"
3. Check "Web Origins"
4. Verifiziere Backend Config (auth-server-url)
```

### Problem: "CORS Error"
**Ursache:** Frontend URL nicht in Client Web Origins
**Lösung:**
1. Admin Console → Clients → school-app-frontend
2. "Web Origins" hinzufügen: `http://localhost:3000`
3. Save & Test

### Problem: Role wird nicht erkannt
**Ursache:** User hat Rolle nicht zugewiesen
**Lösung:**
1. Admin Console → Users → testuser
2. "Role Mappings" Tab
3. Rolle hinzufügen (z.B. "admin")
4. Scope hinzufügen

### Problem: Token wird nicht aktualisiert
**Ursache:** Token Refresh nicht konfiguriert
**Lösung:**
```properties
quarkus.oidc.token.refresh-expired=true
quarkus.oidc.token.refresh-token-time-skew=60S
```

---

## 📚 Weitere Ressourcen

- [Keycloak Dokumentation](https://www.keycloak.org/documentation)
- [Quarkus OIDC Guide](https://quarkus.io/guides/security-oidc)
- [OAuth2 / OIDC RFC 6749](https://tools.ietf.org/html/rfc6749)
- [Keycloak JS Adapter](https://www.keycloak.org/securing-apps/javascript-adapter)

---

## 📋 Nächste Schritte

1. ✅ Docker Compose starten: `docker-compose up`
2. ✅ Keycloak Admin öffnen: `http://localhost:8080/admin`
3. ✅ Realm importieren oder manuell erstellen
4. ✅ Backend starten: `mvn quarkus:dev`
5. ✅ Frontend starten: `npm run dev`
6. ✅ Login testen: `http://localhost:3000`
7. ✅ API Calls mit Token testen

---

**Status:** Production Ready (mit Production Checklist prüfen)  
**Version:** 1.0.0 - Keycloak OIDC Integration  
**Stand:** März 2026
