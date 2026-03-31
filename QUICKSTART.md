# 🎓 School App – Quarkus REST API mit PostgreSQL

Eine vollständige Webanwendung mit **Quarkus**, **REST API**, **PostgreSQL** und **Entity Inheritance**.

## 📋 Inhalt

- ✅ **3-Schichten-Architektur**: Entity → Service → Resource
- ✅ **User-Vererbung**: Student und Teacher erben von User
- ✅ **REST API**: Vollständige CRUD-Operationen
- ✅ **PostgreSQL**: Joined Table Inheritance Strategy
- ✅ **Validierung**: Bean Validation (@Valid, @NotBlank, @Email)
- ✅ **Fehlerbehandlung**: ExceptionMapper für standardisierte Responses
- ✅ **Frontend**: PrimeFaces-ähnliches HTML/CSS Formular

---

## 🚀 Quick Start (5 Minuten)

### 1️⃣ Voraussetzungen
```bash
# Java 21 LTS
java -version

# Maven 3.9+
mvn -version

# PostgreSQL läuft
psql --version
```

### 2️⃣ Datenbank erstellen
```bash
# Als postgres User einloggen
psql -U postgres

# Datenbank erstellen
CREATE DATABASE school_db;

# init.sql ausführen
\c school_db
\i /pfad/zu/init.sql
```

### 3️⃣ Anwendung starten
```bash
cd school_app

# Development Mode (Hot Reload)
mvn quarkus:dev

# Server läuft auf http://localhost:8082
```

### 4️⃣ Frontend öffnen
```
http://localhost:8082/formulare.html
```

---

## 📐 Architektur Diagramm

```
┌─────────────────┐
│   Browser       │
│   (formulare.   │
│    html)        │
└────────┬────────┘
         │ HTTP REST Calls
         ▼
┌─────────────────────────────────────────┐
│  @Path("/students")                     │
│  StudentResource.java                   │
│  - @GET, @POST, @PUT, @DELETE          │
└────────┬────────────────────────────────┘
         │ Dependency Injection
         ▼
┌─────────────────────────────────────────┐
│  @ApplicationScoped                     │
│  StudentService.java                    │
│  - add(), update(), delete(), listAll() │
│  - @Transactional                       │
└────────┬────────────────────────────────┘
         │ EntityManager.persist/find
         ▼
┌─────────────────────────────────────────┐
│  @Entity                                │
│  Student.java (extends User)            │
│  Hibernate ORM                          │
└────────┬────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  PostgreSQL                             │
│  user_account (PK: id)                  │
│  student (FK: user_id)                  │
└─────────────────────────────────────────┘
```

---

## 🔧 Dateistruktur

```
school_app/
│
├── pom.xml                          # Maven Konfiguration
│   ├── quarkus-resteasy
│   ├── quarkus-hibernate-orm
│   ├── quarkus-jdbc-postgresql
│   └── quarkus-hibernate-validator
│
├── init.sql                         # Database Schema + Sample Data
│
├── ARCHITEKTUR.md                   # Detailed Architecture Guide
│
├── src/main/java/org/schoolapp/
│   │
│   ├── model/                       # Entity Layer (JPA)
│   │   ├── User.java                # Abstract Base Class
│   │   │   ├── id (PK)
│   │   │   ├── name
│   │   │   ├── email
│   │   │   └── createdAt
│   │   │
│   │   ├── Student.java             # Extends User
│   │   │   ├── klasse (FK to user_account)
│   │   │   └── matrikelnummer
│   │   │
│   │   └── Teacher.java             # Extends User
│   │       └── subject
│   │
│   ├── dto/                         # Data Transfer Layer
│   │   ├── StudentDTO.java
│   │   │   ├── Validierungen (@NotBlank, @Email)
│   │   │   └── Getter/Setter
│   │   │
│   │   └── TeacherDTO.java
│   │
│   ├── service/                     # Business Logic Layer
│   │   ├── StudentService.java
│   │   │   ├── add(Student)
│   │   │   ├── update(id, Student)
│   │   │   ├── delete(id)
│   │   │   ├── listAll()
│   │   │   └── findById(id)
│   │   │
│   │   └── TeacherService.java
│   │
│   ├── resource/                    # REST API Layer (JAX-RS)
│   │   ├── StudentResource.java
│   │   │   ├── GET /students         → listAll()
│   │   │   ├── GET /students/{id}    → getById()
│   │   │   ├── POST /students        → add()
│   │   │   ├── PUT /students/{id}    → update()
│   │   │   └── DELETE /students/{id} → delete()
│   │   │
│   │   └── TeacherResource.java
│   │
│   ├── mapper/                      # Entity ↔ DTO Conversion
│   │   └── EntityMapper.java
│   │       ├── toDTO(Entity)
│   │       ├── toEntity(DTO)
│   │       └── updateEntity(Entity, DTO)
│   │
│   └── exception/                   # Error Handling
│       └── ValidationExceptionMapper.java
│
├── src/main/resources/
│   └── application.properties       # Quarkus Configuration
│       ├── quarkus.datasource.db-kind=postgresql
│       ├── quarkus.datasource.jdbc.url=jdbc:postgresql://...
│       ├── quarkus.hibernate-orm.database.generation=update
│       └── quarkus.http.port=8082
│
├── frontend/
│   ├── formulare.html               # CRUD Formular (HTML/CSS/JS)
│   │   ├── Student Create/Read/Update/Delete
│   │   ├── Real-time Validierung
│   │   └── REST API Integration
│   │
│   ├── index.html                   # Landing Page
│   └── dashboard.html               # Dashboard
│
└── target/                          # Compiled Output
    ├── classes/
    └── school_app-1.0.0.jar
```

---

## 📝 API Endpoints

### Students
| HTTP | Endpoint | Beschreibung |
|------|----------|-------------|
| `GET` | `/students` | Alle Studenten auflisten |
| `GET` | `/students/{id}` | Student nach ID abrufen |
| `POST` | `/students` | Neuen Student erstellen (201 Created) |
| `PUT` | `/students/{id}` | Student aktualisieren (200 OK) |
| `DELETE` | `/students/{id}` | Student löschen (204 No Content) |

### Teachers (gleiche Struktur)
| HTTP | Endpoint | Beschreibung |
|------|----------|-------------|
| `GET` | `/teachers` | Alle Lehrer auflisten |
| `GET` | `/teachers/{id}` | Lehrer nach ID abrufen |
| `POST` | `/teachers` | Neuen Lehrer erstellen |
| `PUT` | `/teachers/{id}` | Lehrer aktualisieren |
| `DELETE` | `/teachers/{id}` | Lehrer löschen |

---

## 🧪 API Testing (cURL)

### 1. Alle Studenten auflisten
```bash
curl -X GET http://localhost:8082/students \
  -H "Content-Type: application/json"
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Max Mustermann",
    "email": "max@example.com",
    "klasse": "10A",
    "matrikelnummer": "MAT001"
  }
]
```

### 2. Student nach ID abrufen
```bash
curl -X GET http://localhost:8082/students/1 \
  -H "Content-Type: application/json"
```

### 3. Neuen Student erstellen
```bash
curl -X POST http://localhost:8082/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Müller",
    "email": "maria@example.com",
    "klasse": "11A",
    "matrikelnummer": "MAT010"
  }'
```

**Response (201 Created):**
```json
{
  "id": 10,
  "name": "Maria Müller",
  "email": "maria@example.com",
  "klasse": "11A",
  "matrikelnummer": "MAT010"
}
```

### 4. Student aktualisieren
```bash
curl -X PUT http://localhost:8082/students/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Max Mustermann (Updated)",
    "email": "max.new@example.com",
    "klasse": "11A",
    "matrikelnummer": "MAT001"
  }'
```

### 5. Student löschen
```bash
curl -X DELETE http://localhost:8082/students/1
```

---

## ✅ Validierungen

Die Anwendung nutzt **Bean Validation** für Input-Validierung:

```java
@NotBlank(message = "Name darf nicht leer sein")
@Size(min = 2, max = 100, message = "Name muss 2-100 Zeichen sein")
private String name;

@NotBlank(message = "E-Mail darf nicht leer sein")
@Email(message = "Ungültiges E-Mail Format")
private String email;
```

**Fehler-Response (400 Bad Request):**
```json
{
  "name": "Name muss 2-100 Zeichen sein",
  "email": "Ungültiges E-Mail Format"
}
```

---

## 🗄️ Database Schema

### user_account (Base Table - Joined Table Inheritance)
```sql
CREATE TABLE user_account (
    id SERIAL PRIMARY KEY,
    user_type VARCHAR(31) NOT NULL,     -- 'student' oder 'teacher'
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### student (Joined to user_account)
```sql
CREATE TABLE student (
    user_id BIGINT PRIMARY KEY REFERENCES user_account(id) ON DELETE CASCADE,
    klasse VARCHAR(20) NOT NULL,
    matrikelnummer VARCHAR(20) UNIQUE
);
```

### teacher (Joined to user_account)
```sql
CREATE TABLE teacher (
    user_id BIGINT PRIMARY KEY REFERENCES user_account(id) ON DELETE CASCADE,
    subject VARCHAR(100)
);
```

---

## 🔐 Sicherheitshinweise

⚠️ **Für Production ausführen:**

1. **Umgebungsvariablen setzen** (statt Hardcoding)
   ```bash
   export DB_USERNAME=secure_user
   export DB_PASSWORD=strong_password_123!
   export DB_HOST=db.production.com
   ```

2. **Quarkus Security hinzufügen**
   ```xml
   <dependency>
       <groupId>io.quarkus</groupId>
       <artifactId>quarkus-security</artifactId>
   </dependency>
   ```

3. **HTTPS aktivieren** in application.properties
   ```properties
   quarkus.http.ssl.certificate.file=server.crt
   quarkus.http.ssl.certificate.key-file=server.key
   ```

4. **CORS nur für vertrauenswürdige Domains**
   ```properties
   quarkus.http.cors.origins=https://yourdomain.com
   ```

---

## 🛠️ Troubleshooting

### Port bereits in Verwendung
```bash
# Port ändern in application.properties
quarkus.http.port=8083
```

### Database Connection Error
```bash
# PostgreSQL läuft?
sudo systemctl status postgresql

# Datenbank existiert?
psql -U postgres -l | grep school_db

# Connection String prüfen
jdbc:postgresql://localhost:5432/school_db
```

### Validierungsfehler ignorieren
```bash
curl -X POST http://localhost:8082/students \
  -H "Content-Type: application/json" \
  -d '{"name":"","email":"invalid"}'

# Response:
# {"name":"Name darf nicht leer sein","email":"Ungültiges E-Mail Format"}
```

---

## 📚 Weiterführende Ressourcen

- **Quarkus Official**: https://quarkus.io/
- **Hibernate ORM Docs**: https://hibernate.org/orm/
- **Jakarta EE**: https://jakarta.ee/
- **PostgreSQL Docs**: https://www.postgresql.org/docs/

---

## 📞 Support

**Häufige Probleme:**
1. Hot Reload funktioniert nicht? → Quarkus komplett neu starten `mvn quarkus:dev`
2. CORS-Fehler? → `quarkus.http.cors=true` in application.properties
3. Hibernate DDL Generation funktioniert nicht? → `quarkus.hibernate-orm.database.generation=create-drop` zum Testen

---

## 📄 Lizenz

MIT License – Frei verwendbar für Lehrzwecke

---

**Viel Erfolg beim Programmieren! 🚀**
