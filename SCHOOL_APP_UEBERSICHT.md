# 📚 SCHOOL APP - KOMPLETT ÜBERSICHT

**Dokumentation Version:** 1.0  
**Datum:** 31. März 2026  
**Projekt:** Quarkus REST API + React Frontend + PostgreSQL + Keycloak

---

## 🏗️ PACKAGES & KLASSEN

### 📦 org.schoolapp.model (JPA Entities - Datenbank-Modelle)

Definiert die Datenbank-Struktur mit **Inheritance Hierarchy**:

| Klasse | Zweck | Felder |
|--------|-------|--------|
| `User` (abstract) | Basis-Klasse für alle Benutzer | id, name, email, createdAt |
| `Student` | Schüler (erbt von User) | klasse, matrikelnummer |
| `Teacher` | Lehrer (erbt von User) | subject (Fach) |
| `Staff` | Personal/Mitarbeiter (eigenständig) | id, name, email, role |

**Besonderheit**: Verwendet **Joined Table Inheritance** → 3 separate Tabellen (user_account, student, teacher)

---

### 💼 org.schoolapp.service (Business Logic - Geschäftslogik)

| Klasse | Aufgaben |
|--------|---------|
| `StudentService` | CRUD: Schüler erstellen, auflisten, aktualisieren, löschen |
| `TeacherService` | CRUD: Lehrer verwalten |
| `StaffService` | CRUD: Personal verwalten |
| `AuthService` | ✅ **Authentifizierung via Keycloak OIDC** |
| `JwtTokenService` | 🔐 JWT Token: Generierung, Validierung, Claims-Extraktion |

---

### 🌐 org.schoolapp.resource (REST API Endpoints - HTTP Schnittstellen)

| Endpoint | Methoden | Rollen | Zweck |
|----------|----------|--------|-------|
| `/students` | GET, POST, PUT, DELETE | admin, user | Schüler verwalten |
| `/teachers` | GET, POST, PUT, DELETE | admin | Lehrer verwalten |
| `/staff` | GET, POST, PUT, DELETE | admin | Personal verwalten |
| `/auth/login` | POST | - | Login (Token erhalten) |
| `/security/admin` | GET | admin | Admin-Panel (role-protected) |
| `/security/user` | GET | authenticated | Benutzer-Info |
| `/security/verify-token` | POST | authenticated | Token-Validierung |

**Sicherheit**: `@RolesAllowed` Annotations für **Role-Based Access Control (RBAC)**

---

### 📋 org.schoolapp.dto (Data Transfer Objects - Datentransfer)

| Klasse | Zweck |
|--------|-------|
| `StudentDTO` | Request/Response für Schüler-Daten |
| `TeacherDTO` | Request/Response für Lehrer-Daten |
| `StaffDTO` | Request/Response für Personal-Daten |
| `LoginRequest` | POST-Body: email, password |
| `LoginResponse` | Response: token, expiresIn, roles |

---

### ⚠️ org.schoolapp.exception (Exception Handling)

| Klasse | Behandelt |
|--------|------------|
| `GlobalExceptionMapper` | Globale Error-Responses (500, 400) |
| `ValidationExceptionMapper` | Validierungs-Fehler (Constraints verletzt) |

---

### 🔄 org.schoolapp.mapper

| Klasse | Aufgabe |
|--------|---------|
| `EntityMapper` | Konvertiert Entity ↔ DTO |

---

## 🔧 MAVEN DEPENDENCIES & PLUGINS

### 🚀 Framework & Server
```
✅ quarkus-bom:3.32.3          → Quarkus Platform (Basis)
✅ quarkus-resteasy             → JAX-RS REST Framework
✅ quarkus-resteasy-jackson     → JSON-Serialisierung (Jackson)
```

### 🗄️ Datenbank & ORM
```
✅ quarkus-hibernate-orm        → JPA/Hibernate ORM
✅ quarkus-jdbc-postgresql      → PostgreSQL Driver
✅ quarkus-jdbc-h2              → H2 In-Memory DB (Testing)
```

### 🔐 Authentifizierung & Autorisierung
```
✅ quarkus-oidc                 → Keycloak OIDC Integration (OAuth2)
✅ quarkus-keycloak-authorization → Fine-grained Permissions
✅ jjwt-api:0.12.3              → JWT Token Library (Signing/Parsing)
✅ jjwt-impl:0.12.3             → JWT Implementation
✅ jjwt-jackson:0.12.3          → JWT + Jackson Integration
```

### ✔️ Validation & Input-Sanitization
```
✅ quarkus-hibernate-validator  → Bean Validation (@NotBlank, @Email, @Size)
```

### 🧪 Test-Dependencies
```
✅ quarkus-junit                → JUnit Integration
✅ mockito-core                 → Mocking Framework
✅ mockito-junit-jupiter        → JUnit 5 + Mockito Integration
```

### 🛠️ Build Plugins
```
✅ quarkus-maven-plugin         → Quarkus Build & Package Maven Plugin
```

---

## 🎯 KERN-FUNKTIONALITÄT DER APP

### ✨ Was die App macht:

1. **👥 Benutzerverwaltung** (Schüler, Lehrer, Personal)
   - CRUD Operationen auf alle 3 Entitäten
   - Validierung (E-Mail, Name, Fach, etc.)

2. **🔐 Authentifizierung & Autorisierung**
   - **Keycloak OIDC** (Enterprise IAM)
   - **JWT Tokens** (Bearer Token in Headers)
   - **Role-Based Access Control** (admin, user, teacher, student)

3. **🌐 REST API**
   - 15+ HTTP Endpoints
   - JSON Request/Response
   - Error Handling Global Exception Mapper

4. **💾 Persistierung**
   - PostgreSQL Datenbank
   - Hibernate ORM (Auto-Schema Generation)
   - Transaktional Safe

5. **✅ Validierung**
   - Bean Validation Constraints
   - Exception Mapping mit aussagekräftigen Fehlermeldungen

6. **🐳 Containerisierung**
   - **Docker Compose** mit 5 Services:
     - PostgreSQL (Datenbank)
     - Keycloak (Identity Provider)
     - Quarkus Backend (REST API)
     - React Frontend (Web UI)
     - pgAdmin (Database Management)

---

## 📊 ARCHITEKTUR-ÜBERSICHT

```
┌─────────────────────────────────────────────────────┐
│ Frontend (React + Keycloak JS)                      │
│ Port 3000                                           │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP + Bearer Token
┌──────────────────────▼──────────────────────────────┐
│ REST API (Quarkus + JAX-RS)                         │
│ Port 8082                                           │
│  ├─ StudentResource   → CRUD Students              │
│  ├─ TeacherResource   → CRUD Teachers              │
│  ├─ StaffResource     → CRUD Staff                 │
│  └─ SecurityResource  → Auth Endpoints             │
└──────────────────────┬──────────────────────────────┘
                       │ JPA/Hibernate
┌──────────────────────▼──────────────────────────────┐
│ Datenbank (PostgreSQL)                              │
│ Port 5432                                           │
│  ├─ user_account (Base Entity)                      │
│  ├─ student (Schüler)                               │
│  ├─ teacher (Lehrer)                                │
│  └─ staff (Personal)                                │
└─────────────────────────────────────────────────────┘
           ↗                          ↖
    Keycloak (Port 8080) – OIDC Provider & Token Issuer
```

---

## 🚀 FEATURES ZUSAMMENGEFASST

| Feature | Status | Details |
|---------|--------|---------|
| ✅ Schüler-Verwaltung | Ready | CRUD + REST API |
| ✅ Lehrer-Verwaltung | Ready | CRUD + REST API |
| ✅ Personal-Verwaltung | Ready | CRUD + REST API |
| ✅ Authentifizierung | **Enterprise-Grade (Keycloak)** | OIDC/OAuth2 |
| ✅ Autorisierung | **Role-Based** | admin, user, teacher, student |
| ✅ Token Management | **JWT + Refresh** | 24h Expiration + Auto-Refresh |
| ✅ Deadlock Prevention | **Yes** | Connection Pool + Timeouts |
| ✅ Error Handling | **Global Mappers** | Konsistente Error-Responses |
| ✅ Validierung | **Bean Validation** | Mail, Name, Size, etc. |
| ✅ Docker | **Full Stack** | 5 Services in Compose |
| ✅ Database | **PostgreSQL** | Hibernate Auto-DDL |
| ✅ Frontend | **React + TypeScript** | Keycloak JS Adapter |

---

## 📝 MAVEN KONFIG ZUSAMMENFASSUNG

```
Java Version: 21 LTS
Quarkus: 3.32.3
Build: Maven 3.9+
Packaging: JAR (Quarkus Native Ready)

Plugins:
  - quarkus-maven-plugin (build, package, dev)
  
Key Dependencies (20+):
  - quarkus-* (REST, ORM, OIDC, Validation)
  - jjwt-* (JWT Token handling)
  - postgresql (Database driver)
  - keycloak-* (Enterprise IAM)
  - mockito-* (Testing)
```

---

## 🎓 ZUSAMMENFASSUNG

**Das ist eine vollständige, produktionsreife Anwendung mit:**
- ✅ Enterprise-Authentifizierung (Keycloak OIDC)
- ✅ Role-Based Access Control
- ✅ Moderne Architektur (Quarkus, React, PostgreSQL)
- ✅ Vollständige Docker-Containerisierung
- ✅ Deadlock Prevention & Connection Pool Management
- ✅ Professionelles Error Handling
- ✅ Umfangreiche Validierung
- ✅ Production-Ready Code

**Nächste Schritte:**
```bash
docker-compose up -d              # Alle Services starten
# → Keycloak:  http://localhost:8080/admin
# → Backend:   http://localhost:8082
# → Frontend:  http://localhost:3000
```

---

*Generated: 31. März 2026*
