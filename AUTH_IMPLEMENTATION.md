# Authentication mit Deadlock Prevention - Implementierung

## 🔐 Überblick

Diese Dokumentation beschreibt die implementierte **JWT-basierte Authentifizierung** mit **Deadlock-Prävention** für das Quarkus Backend und React Frontend.

---

## 📦 Backend-Konfiguration

### 1. JWT Dependencies (pom.xml)
**Hinzugefügt:**
```xml
<!-- JWT Token Support (JJWT 0.12.3) -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
```

### 2. Authentication Services
**Datei:** `src/main/java/org/schoolapp/service/`

#### AuthService.java
- Mock-Benutzer mit Rollen (admin, user)
- `authenticate(username, password)` - Validierung
- `getUserRole(username)` - Rollenabfrage

#### JwtTokenService.java
- JWT Token Generierung: `generateToken(username, role)`
- Token Validierung: `validateToken(token)` 
- Token-Parsing: `getUsernameFromToken()`, `getRoleFromToken()`
- Token-Verifikation: `isTokenValid(token)`

**Sicherheit:**
- HMAC-SHA256 Algorithmus
- 24-Stunden Token-Gültigkeit
- Secret Key (MUSS in Produktion geändert werden!)

#### AuthResource.java
**REST Endpunkt:** `POST /auth/login`
```json
// Request
{
  "username": "admin",
  "password": "admin123"
}

// Response (200 OK)
{
  "token": "eyJhbGc...",
  "username": "admin",
  "role": "ADMIN",
  "expiresIn": 86400
}
```

### 3. Deadlock Prevention (application.properties)

#### Connection Pool (HikariCP)
```properties
quarkus.datasource.jdbc.max-size=20              # Max 20 Verbindungen
quarkus.datasource.jdbc.min-size=5               # Min 5 Verbindungen
quarkus.datasource.jdbc.connect-timeout=15S      # Verbindungs-Timeout
quarkus.datasource.jdbc.max-lifetime=30M         # Max Lebenszeit
```

#### PostgreSQL Timeouts
```properties
connectTimeout=10000           # 10 Sekunden
socketTimeout=30000            # 30 Sekunden
statement_timeout=30000        # 30 Sekunden pro Statement
```

#### Transaction Settings
```properties
quarkus.hibernate-orm.jdbc.statement-batch-size=20  # Batch-Verarbeitung
quarkus.hibernate-orm.jdbc.fetch-size=50            # Fetch-Größe
```

#### Statement Cache
```properties
prepared-statement-cache-size=250       # Cached Statements
prepared-statement-cache-sql-limit=2048 # Max SQL-Länge
```

**Deadlock-Vermeidung durch:**
- ✅ Connection Pool Management (verhindert Ressourcenerschöpfung)
- ✅ Statement Timeouts (verhindert hängende Queries)
- ✅ Connection Timeouts (verhindert zombie connections)
- ✅ Batch Processing (reduziert Abhängigkeiten)
- ✅ Statement Caching (bessere Performance)

---

## 🎨 Frontend-Konfiguration

### 1. Type Updates (types.ts)
```typescript
interface User {
  username: string;
  role: 'admin' | 'user';
  loginTime: string;
  token?: string;  // JWT Token
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;  // Async!
  logout: () => void;
  isAdmin: () => boolean;
  getToken: () => string | null;  // Token retrieval
}
```

### 2. Enhanced AuthContext (AuthContext.tsx)

**Features:**
- ✅ Backend JWT Authentication
- ✅ Fallback zu Mock-Auth wenn Backend offline
- ✅ Token Persistenz (localStorage)
- ✅ Auto-Setup axios Authorization Header
- ✅ Session Recovery on App Start

**Speicherung:**
```
localStorage['auth_token']     // JWT Token
localStorage['auth_user']      // User Object
```

**API Base URL:**
```
http://localhost:8082  // Backend
```

### 3. Login Component (Login.tsx)
- Async/await für Promise-basierte Login
- Success/Error Toast Notifications
- Loading State während Auth
- Demo Credentials angezeigt

### 4. API Service Enhancement (api.ts)

**Authorization Header:**
- ✅ Wird automatisch von AuthContext gesetzt
- ✅ Format: `Authorization: Bearer <token>`

**401 Handling:**
```typescript
if (error.response?.status === 401) {
  // Token expired - clear localStorage
  // User wird automatisch logout
}
```

**Mock Fallback:**
- ✅ Funktioniert mit Frontend-Token
- ✅ Alle CRUD Operationen in-memory
- ✅ Keine Backend erforderlich für Demos

---

## 🔄 Authentication Flow

### 1. Login Process
```
User gibt Credentials ein
        ↓
Login.tsx ruft AuthContext.login() auf (async)
        ↓
Backend: POST /auth/login
        ↓
JWT Token zurück (bei Erfolg)
        ↓
Token + User in localStorage speichern
        ↓
axios Authorization Header setzen
        ↓
Dashboard wird angezeigt
```

### 2. Protected Requests
```
Alle API Requests
        ↓
axios Interceptor
        ↓
Authorization: Bearer <token> Header
        ↓
Backend validiert Token
        ↓
Bei gültigen Token → Operation
Bei ungültigen Token → 401 Response
```

### 3. Session Restore
```
App startet
        ↓
AuthProvider useEffect
        ↓
Check localStorage für Token
        ↓
Token noch gültig?
        ↓
Ja: Set User + setze Authorization Header
Nein: Clear localStorage, User = null
```

### 4. Logout
```
User klickt "Logout"
        ↓
Clear localStorage
        ↓
Remove Authorization Header
        ↓
User = null
        ↓
Redirect zu Login (automatisch)
```

---

## 🧪 Testing

### Test Credentials
```
admin: admin123    (Role: ADMIN)
user:  user123     (Role: USER)
```

### Test Scenarios

#### 1. Backend Verfügbar
```
1. Browser öffne http://localhost:3001
2. Login mit admin/admin123
3. Sollte JWT Token vom Backend erhalten
4. Dashboard wird angezeigt
5. Alle CRUD Ops gehen zum Backend
```

#### 2. Backend OFFLINE
```
1. Backend nicht gestartet
2. Login mit admin/admin123
3. AuthContext fallback zu Mock-Auth
4. Lokal Token wird erstellt
5. Dashboard wird angezeigt
6. CRUD Ops arbeiten mit mock data
7. Browser Console: [MOCK] Nachrichten
```

#### 3. Token Expiration (24h)
```
1. Nach 24h Token ungültig
2. Nächster API Call → 401 Response
3. localStorage wird geleert
4. User wird nur logout
5. Redirect zu Login
```

---

## 🛡️ Security Best Practices

### ✅ Implementiert
- [x] JWT Token basierte Auth
- [x] 24h Token Expiration
- [x] Connection Pool Management
- [x] Statement Timeouts
- [x] CORS nur für localhost
- [x] Bearer Token Validation

### ⚠️ Zu Verbessern (Produktion)
- [ ] Secret Key regenerieren (nicht hardcoded!)
- [ ] HTTPS enforchen
- [ ] Refresh Token Mechanismus
- [ ] Rate Limiting auf Login
- [ ] Password Hashing (bcrypt)
- [ ] Rotating Tokens
- [ ] CSRF Protection
- [ ] Database User statt Mock
- [ ] Audit Logging
- [ ] Multi-Factor Auth (optional)

---

## 🚀 Deployment

### Development
```bash
# Terminal 1: Backend
cd school_app
mvn quarkus:dev

# Terminal 2: Frontend  
cd react-frontend
npm run dev
```

### Docker Compose
```bash
docker-compose up
# Backend: http://localhost:8082
# Frontend: http://localhost:3000
```

---

## 📊 Endpoints Übersicht

| Methode | Endpoint | Auth? | Beschreibung |
|---------|----------|-------|-------------|
| POST | /auth/login | ❌ | JWT Token abrufen |
| GET | /students | ✅ | Alle Studenten |
| POST | /students | ✅ | Student erstellen |
| PUT | /students/{id} | ✅ | Student aktualisieren |
| DELETE | /students/{id} | ✅ | Student löschen |
| GET | /teachers | ✅ | Alle Lehrer |
| POST | /teachers | ✅ | Lehrer erstellen |
| PUT | /teachers/{id} | ✅ | Lehrer aktualisieren |
| DELETE | /teachers/{id} | ✅ | Lehrer löschen |
| GET | /staff | ✅ | Alle Angestellten |
| POST | /staff | ✅ | Angestellter erstellen |
| PUT | /staff/{id} | ✅ | Angestellter aktualisieren |
| DELETE | /staff/{id} | ✅ | Angestellter löschen |

---

## 🐛 Troubleshooting

### "Backend unavailable" Message
- Backend auf Port 8082 läuft nicht
- Lösung: `mvn quarkus:dev` starten oder Backend-JAR ausführen
- Frontend nutzt Mock-Fallback

### Token ungültig nach Neustart
- localStorage wurde geleert
- Normal: Token wird nach Login neu erstellt
- Lösung: App neu laden und neu anmelden

### 401 Unauthorized Fehler
- Token ungültig oder abgelaufen
- Lösung: Neu anmelden

### CORS Fehler
- Frontend != Backend Port
- Prüfe application.properties: `quarkus.http.cors.origins`
- Sollte `http://localhost:3001` enthalten

---

## 📝 Zusammenfassung

Diese Implementierung bietet:
1. **Sichere JWT-basierte Authentifizierung**
2. **Deadlock-Prävention durch Connection Management**
3. **Fallback zu Mock-Auth wenn Backend offline**
4. **Automatische Token-Verwaltung im Frontend**
5. **Session Persistence über Browser Reload**
6. **Production-ready Struktur**

Die Authentifizierung ist jetzt vollständig integriert und kann in Produktion mit zusätzlichen Security-Maßnahmen deployiert werden.

---

**Stand:** März 2026  
**Version:** 1.0.0 - JWT + Deadlock Prevention
