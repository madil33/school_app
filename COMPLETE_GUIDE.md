# 🎓 School App - Vollständige Dokumentation

Eine moderne **Full-Stack Webanwendung** mit Quarkus (Java), React (TypeScript) und PostgreSQL - alles mit Docker.

---

## 📊 Projekt-Übersicht

| Komponente | Technologie | Details |
|-----------|-----------|---------|
| **Backend API** | Quarkus 3.32 + Java 21 | REST CRUD für Students, Teachers, Staff |
| **Database** | PostgreSQL 16 | Joined Table Inheritance, 3 Tabellen |
| **Frontend** | React 18 + TypeScript + Vite | Dashboard, User Management, Auth |
| **UI Components** | PrimeReact + PrimeFlex | DataTables, Modals, Forms, Icons |
| **Containerization** | Docker + Docker Compose | PostgreSQL, Backend, Frontend, pgAdmin |

---

## 🚀 Quick Start mit Docker

### Schritt 1: Backend kompilieren
```powershell
cd C:\Users\vedde\workspace\school_app

# Environment setzen
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21'
$env:MAVEN_HOME = 'C:\Program Files\maven\apache-maven-3.9.9'
$env:PATH = "$env:MAVEN_HOME\bin;$env:JAVA_HOME\bin;$env:PATH"

# Build
mvn clean install -DskipTests
```

### Schritt 2: Docker Compose starten
```powershell
# Alle 4 Services starten
docker-compose up -d

# Status prüfen
docker-compose ps
```

### Schritt 3: Services öffnen

| Service | URL | Credentials |
|---------|-----|------------|
| 🎨 **Frontend** | http://localhost:3000 | admin / admin123 |
| 🔌 **Backend API** | http://localhost:8082 | - |
| 📊 **pgAdmin** | http://localhost:5050 | admin@example.com / admin |
| 💾 **Database** | localhost:5432 | postgres / madil3 |

---

## 📁 Projektstruktur

```
school_app/
├── 🎯 Docker Files
│   ├── docker-compose.yml        # 4 Services: PostgreSQL, Backend, Frontend, pgAdmin
│   ├── Dockerfile               # Backend: Multi-stage Java 21 Build
│   ├── Dockerfile.frontend      # Frontend: Node Build + Nginx Runtime
│   ├── docker/
│   │   ├── nginx.conf          # Nginx Server Config
│   │   └── default.conf        # API Proxy Routing
│   ├── docker-start.ps1        # PowerShell Start-Script
│   └── docker-run.sh           # Bash Start-Script
│
├── 🔧 Backend (Quarkus)
│   ├── pom.xml                 # Maven Dependencies
│   ├── src/main/java/org/schoolapp/
│   │   ├── model/              # JPA Entities (Student, Teacher, Staff, User)
│   │   ├── service/            # Business Logic & @Transactional
│   │   ├── resource/           # REST Endpoints (@Path, @GET, @POST, etc)
│   │   ├── dto/                # Data Transfer Objects
│   │   ├── mapper/             # Entity ↔ DTO Mapping
│   │   └── exception/          # Error Handling
│   ├── src/main/resources/
│   │   ├── application.properties    # Database Config
│   │   └── META-INF/resources/      # Static HTML (served by Quarkus)
│   └── init.sql                # Database Initialization
│
├── 🎨 Frontend (React)
│   ├── react-frontend/
│   │   ├── package.json        # Dependencies: React, PrimeReact, Axios
│   │   ├── vite.config.ts      # Build Config + Dev Proxy
│   │   ├── src/
│   │   │   ├── App.tsx         # Router & Layout
│   │   │   ├── main.tsx        # React Bootstrap
│   │   │   ├── types.ts        # TypeScript Interfaces
│   │   │   ├── index.css       # Global Styles
│   │   │   ├── components/     # UI Components
│   │   │   │   ├── Login.tsx              # Auth Form
│   │   │   │   ├── Dashboard.tsx         # Stats/Overview
│   │   │   │   ├── StudentList.tsx       # CRUD Table
│   │   │   │   ├── TeacherList.tsx       # CRUD Table
│   │   │   │   └── StaffList.tsx         # CRUD Table
│   │   │   ├── context/        # React Context
│   │   │   │   └── AuthContext.tsx       # User State Management
│   │   │   ├── services/       # API Layer
│   │   │   │   └── api.ts              # Axios Instance + API Methods
│   │   │   └── utils/
│   │   │       └── validation.ts        # Form Validation Hook
│   │   └── dist/               # Build Output (Nginx serves this)
│
└── 📚 Documentation
    ├── README.md               # Original Setup Guide
    ├── DOCKER.md              # Docker-Specific Instructions
    ├── PROJECT_SUMMARY.md     # Project Overview
    ├── ARCHITEKTUR.md         # Architecture Details
    └── LAYER_GUIDE.md         # Design Patterns
```

---

## 🔄 REST API Endpoints

All endpoints return JSON, require no authentication (for now).

### Students
```bash
# Get all
curl http://localhost:8082/students

# Create
curl -X POST http://localhost:8082/students \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@school.de","klasse":"10A"}'

# Update
curl -X PUT http://localhost:8082/students/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@school.de","klasse":"10B"}'

# Delete
curl -X DELETE http://localhost:8082/students/1
```

### Teachers
```bash
GET /teachers
POST /teachers {"name":"...", "email":"...", "subject":"..."}
PUT /teachers/{id}
DELETE /teachers/{id}
```

### Staff
```bash
GET /staff
POST /staff {"name":"...", "email":"...", "role":"..."}
PUT /staff/{id}
DELETE /staff/{id}
```

---

## 🏗️ Architektur - 3-Layer Design

```
┌─────────────────────────────────────────┐
│  FRONTEND (React + TypeScript)          │
│  - Login & Dashboard                    │
│  - CRUD Components für 3 Entities       │
│  - Validation Hook (useFormValidation)  │
└──────────────┬──────────────────────────┘
               │ HTTP/REST (JSON)
┌──────────────▼──────────────────────────┐
│  REST RESOURCE LAYER (Quarkus)          │
│  - StudentResource, TeacherResource...  │
│  - @Path, @GET, @POST, @PUT, @DELETE   │
│  - JSON Serialization (Jackson)         │
└──────────────┬──────────────────────────┘
               │ @Inject EntityManager
┌──────────────▼──────────────────────────┐
│  SERVICE LAYER                          │
│  - StudentService, TeacherService...    │
│  - Business Logic                       │
│  - @Transactional CRUD Methods          │
└──────────────┬──────────────────────────┘
               │ persist() / find() / merge()
┌──────────────▼──────────────────────────┐
│  PERSISTENCE LAYER (Hibernate ORM)      │
│  - JPA Entities (Student, Teacher...)   │
│  - Joined Table Inheritance             │
│  - PostgreSQL Database                  │
└─────────────────────────────────────────┘
```

---

## 🛠️ Docker Commands Cheat Sheet

```bash
# Start all services
docker-compose up -d

# View running containers
docker-compose ps

# View logs (all)
docker-compose logs

# View logs (backend only)
docker-compose logs -f backend

# Stop and remove containers
docker-compose down

# Stop and remove EVERYTHING (including volumes)
docker-compose down -v

# Restart a specific service
docker-compose restart backend

# Rebuild images
docker-compose build --no-cache

# Execute command in container
docker-compose exec backend sh
docker-compose exec postgres psql -U postgres -d school_db
```

---

## 🔐 Authentication Status

- ✅ **Frontend**: Login Form with mock credentials (admin/admin123, user/user123)
- ✅ **AuthContext**: User state management & role-based access
- ⏳ **Backend**: No JWT/OAuth yet (planned for next phase)
- ⏳ **Backend Guards**: No @RolesAllowed/@Authorized decorators yet

**Next**: Implement Spring Security / Quarkus Auth for real authentication.

---

## ✨ Features Completed

### Backend
- ✅ 3-Layer Architecture (Resource → Service → Repository)
- ✅ JPA Entities with Joined Table Inheritance
- ✅ Full CRUD REST API
- ✅ PostgreSQL Integration
- ✅ Bean Validation (@NotBlank, @Email, @Size)
- ✅ Error Handling (GlobalExceptionMapper)
- ✅ Docker Containerization

### Frontend
- ✅ React 18 + TypeScript + Vite
- ✅ PrimeReact Component Library
- ✅ Login Component (mock auth)
- ✅ Dashboard with Statistics
- ✅ Data Tables (CRUD, Pagination, Filter)
- ✅ Modal Dialogs (Create/Edit/Delete)
- ✅ Toast Notifications
- ✅ Form Validation Hook
- ✅ API Service Layer (Axios)
- ✅ Responsive Design

### DevOps
- ✅ Docker Compose (4 services)
- ✅ Multi-stage Docker Builds
- ✅ Nginx Reverse Proxy + API Routing
- ✅ PostgreSQL with Volume Persistence
- ✅ pgAdmin for Database Management
- ✅ Health Checks

---

## 📋 Geplante Features (Phase 2)

- [ ] Backend JWT Authentication
- [ ] Role-based Authorization (@RolesAllowed)
- [ ] API Documentation (OpenAPI/Swagger)
- [ ] File Upload Support
- [ ] Audit Logging
- [ ] Caching Layer (Redis)
- [ ] Email Notifications
- [ ] Unit Tests + Integration Tests
- [ ] CI/CD Pipeline (GitHub Actions)
- [ ] Production Deployment (Kubernetes / Azure)

---

## 🐛 Troubleshooting

### Port bereits in Verwendung
```bash
# Port 8082 prüfen
netstat -ano | findstr :8082

# Anderen Port in docker-compose.yml verwenden
ports:
  - "8090:8082"  # HOST:CONTAINER
```

### Frontend verbindet sich nicht zum Backend
```bash
# 1. Backend Logs prüfen
docker-compose logs backend

# 2. API URL prüfen (sollte localhost:8082 sein)
# In Frontend: http://localhost:8082

# 3. CORS aktivieren (falls nötig)
# Backend: quarkus.http.cors=true
```

### PostgreSQL Fehler
```bash
# DB Logs prüfen
docker-compose logs postgres

# In pgAdmin verbinden:
# Host: postgres:5432
# Username: postgres
# Password: madil3
# Database: school_db
```

### Docker Image Build schlägt fehl
```bash
# Cache leeren
docker-compose build --no-cache

# Oder komplett neu starten
docker system prune -a  # ACHTUNG: Löscht alle Images!
```

---

## 📚 Ressourcen

- [Quarkus Docs](https://quarkus.io/guides/)
- [React Docs](https://react.dev)
- [PrimeReact Components](https://primereact.org)
- [Docker Compose](https://docs.docker.com/compose/)
- [PostgreSQL](https://www.postgresql.org/docs/)

---

## 👤 Autoren & Lizenz

Erstellt: 31. März 2026  
Lizenz: MIT  
