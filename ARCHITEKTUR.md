# Quarkus REST API + PostgreSQL – Vollständige Architektur

## Überblick
Diese Dokumentation zeigt die vollständige **3-Schichten-Architektur** für eine Quarkus-Webanwendung mit CRUD-Operationen.

```
┌─────────────────────────────────────────────┐
│          FRONTEND (HTML/PrimeFaces)         │
│  - formulare.html (Student CRUD)            │
│  - React Frontend (optional - src/)         │
└──────────────┬──────────────────────────────┘
               │ HTTP/REST
┌──────────────▼──────────────────────────────┐
│  REST RESOURCE LAYER                        │
│  - StudentResource.java (@Path, @GET/@POST)│
│  - Response-Status (201, 404 etc)          │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│  SERVICE LAYER                              │
│  - StudentService.java (@ApplicationScoped) │
│  - add(), update(), delete(), listAll()    │
│  - Business Logic & Validation             │
└──────────────┬──────────────────────────────┘
               │ @Inject EntityManager
┌──────────────▼──────────────────────────────┐
│  PERSISTENCE LAYER                          │
│  - Student.java (JPA @Entity)              │
│  - Hibernate ORM → PostgreSQL              │
│  - Joined Table Inheritance (User ← Student)│
└────────────────────────────────────────────┘
```

---

## 1. ENTITY LAYER – Vererbungsstruktur

### User.java (Abstract Base Class)
```
@Entity
@Table(name = "user_account")
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class User {
    @Id private Long id;
    private String name;
    private String email;
    private Long createdAt;
}
```

**Warum abstract?** Die User-Klasse dient nur als Basisklasse und sollte nicht direkt instanziiert werden.

### Student.java (Erbt von User)
```
@Entity
@Table(name = "student")
@PrimaryKeyJoinColumn(name = "user_id")  // Foreign Key zur user_account Tabelle
public class Student extends User {
    private String klasse;
    private String matrikelnummer;
}
```

**Database Schema (Joined Table Inheritance):**
```sql
-- Basis-Tabelle (alle Benutzer)
user_account (id, user_type, name, email, created_at)

-- Kind-Tabelle (nur Student-spezifische Felder)
student (user_id → FK, klasse, matrikelnummer)
```

---

## 2. DTO LAYER – Data Transfer Objects

**Warum DTOs?**
- ✅ Entkopplung von Entity-Struktur
- ✅ API-Versioning ohne Entity-Änderung
- ✅ Nur notwendige Felder exponieren
- ✅ Validierung auf DTO-Ebene (@Valid)

### StudentDTO.java
```java
public class StudentDTO {
    private Long id;
    
    @NotBlank(message = "Name darf nicht leer sein")
    @Size(min = 2, max = 100)
    private String name;  // Erbt vom User-DTO
    
    @Email
    private String email;  // Erbt vom User-DTO
    
    @NotBlank
    private String klasse;
    
    private String matrikelnummer;
}
```

---

## 3. SERVICE LAYER – Business Logic

### StudentService.java (@ApplicationScoped)
```java
@ApplicationScoped  // Container-Manager für Dependency Injection
public class StudentService {
    @Inject
    EntityManager em;  // JPA EntityManager (Hibernate)
    
    // LESEN
    public List<Student> listAll() {
        return em.createQuery("from Student", Student.class).getResultList();
    }
    
    // SCHREIBEN
    @Transactional  // Automatisches Commit bei Erfolg, Rollback bei Fehler
    public Student add(Student student) {
        em.persist(student);
        return student;
    }
    
    // AKTUALISIEREN
    @Transactional
    public Student update(Long id, Student student) {
        Student entity = em.find(Student.class, id);
        if (entity == null) return null;
        entity.setName(student.getName());
        // ... weitere Felder aktualisieren
        return entity;  // JPA tracked changes, Flush on Commit
    }
    
    // LÖSCHEN
    @Transactional
    public boolean delete(Long id) {
        Student entity = em.find(Student.class, id);
        if (entity == null) return false;
        em.remove(entity);
        return true;
    }
}
```

**Wichtige Konzepte:**
- `@ApplicationScoped`: Singleton pro Anwendung
- `@Transactional`: Wraps method in DB transaction
- `@Inject EntityManager`: Hibernate Persistence Layer

---

## 4. RESOURCE LAYER – REST API Endpoints

### StudentResource.java
```java
@Path("/students")                              // Base URL: /students
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StudentResource {
    @Inject
    StudentService studentService;
    
    @Inject
    EntityMapper mapper;
    
    // GET /students
    @GET
    public List<StudentDTO> list() {
        return mapper.toStudentDTOList(studentService.listAll());
    }
    
    // GET /students/{id}
    @GET
    @Path("/{id}")
    public StudentDTO getById(@PathParam("id") Long id) {
        Student entity = studentService.findById(id);
        if (entity == null) 
            throw new NotFoundException("Student nicht gefunden");
        return mapper.toDTO(entity);
    }
    
    // POST /students (Create)
    @POST
    public Response add(@Valid StudentDTO dto) {  // @Valid aktiviert Bean Validation
        Student entity = mapper.toEntity(dto);
        Student saved = studentService.add(entity);
        return Response.status(Response.Status.CREATED)  // 201 Created
                       .entity(mapper.toDTO(saved))
                       .build();
    }
    
    // PUT /students/{id} (Update)
    @PUT
    @Path("/{id}")
    public StudentDTO update(@PathParam("id") Long id, @Valid StudentDTO dto) {
        Student entity = studentService.findById(id);
        if (entity == null)
            throw new NotFoundException("Student nicht gefunden");
        mapper.updateEntity(entity, dto);
        return mapper.toDTO(studentService.update(id, entity));
    }
    
    // DELETE /students/{id}
    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        if (!studentService.delete(id))
            throw new NotFoundException("Student nicht gefunden");
        return Response.noContent().build();  // 204 No Content
    }
}
```

**REST Status Codes:**
- `200 OK`: GET erfolgreich
- `201 CREATED`: POST erfolgreich (mit Location Header)
- `204 NO CONTENT`: DELETE erfolgreich
- `400 BAD REQUEST`: Validierungsfehler (@Valid)
- `404 NOT FOUND`: Ressource existiert nicht

---

## 5. MAPPER – Entity ↔ DTO Konvertierung

### EntityMapper.java
```java
@ApplicationScoped
public class EntityMapper {
    
    // Entity → DTO (für Response)
    public StudentDTO toDTO(Student entity) {
        if (entity == null) return null;
        return new StudentDTO(
            entity.getId(),
            entity.getName(),
            entity.getEmail(),
            entity.getKlasse(),
            entity.getMatrikelnummer()
        );
    }
    
    // DTO → Entity (für neue Entities)
    public Student toEntity(StudentDTO dto) {
        if (dto == null) return null;
        Student student = new Student();
        student.setName(dto.getName());
        student.setEmail(dto.getEmail());
        student.setKlasse(dto.getKlasse());
        student.setMatrikelnummer(dto.getMatrikelnummer());
        return student;
    }
    
    // Existierende Entity aktualisieren
    public void updateEntity(Student entity, StudentDTO dto) {
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setKlasse(dto.getKlasse());
        entity.setMatrikelnummer(dto.getMatrikelnummer());
    }
    
    // Batch-Konvertierung
    public List<StudentDTO> toStudentDTOList(List<Student> entities) {
        return entities.stream()
                       .map(this::toDTO)
                       .collect(Collectors.toList());
    }
}
```

---

## 6. Database Configuration (application.properties)

```properties
# PostgreSQL Connection
quarkus.datasource.db-kind=postgresql
quarkus.datasource.username=${DB_USERNAME:postgres}
quarkus.datasource.password=${DB_PASSWORD:}
quarkus.datasource.jdbc.url=jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:school_db}

# Hibernate ORM
quarkus.hibernate-orm.database.generation=update  # Auto-generate DDL
quarkus.hibernate-orm.dialect=org.hibernate.dialect.PostgreSQLDialect

# HTTP Configuration
quarkus.http.port=8082
quarkus.application.name=school_app
```

---

## 7. API Beispiele (cURL)

### Alle Studenten auflisten
```bash
curl -X GET http://localhost:8082/students
```

### Student nach ID abrufen
```bash
curl -X GET http://localhost:8082/students/1
```

### Neuen Student erstellen
```bash
curl -X POST http://localhost:8082/students \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Müller",
    "email": "maria@example.com",
    "klasse": "11A",
    "matrikelnummer": "MAT004"
  }'
```

### Student aktualisieren
```bash
curl -X PUT http://localhost:8082/students/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Max Mustermann (updated)",
    "email": "max.new@example.com",
    "klasse": "11A",
    "matrikelnummer": "MAT001"
  }'
```

### Student löschen
```bash
curl -X DELETE http://localhost:8082/students/1
```

---

## 8. Validierungsfeatures (@Valid)

**Bean Validation Annotationen:**
```java
@NotBlank(message = "Name darf nicht leer sein")
@Size(min = 2, max = 100, message = "Name muss 2-100 Zeichen sein")
@Email(message = "Ungültige E-Mail")
@Pattern(regexp = "^[A-Z0-9]+$", message = "Nur Großbuchstaben und Zahlen")
@Min(1) @Max(100)  // Für numerische Felder
@FutureOrPresent   // Für Daten
```

**Fehlerbehandlung:**
```java
@Provider  // Exception Mapper für validationException
public class ValidationExceptionMapper 
    implements ExceptionMapper<ValidationException> {
    
    @Override
    public Response toResponse(ValidationException exception) {
        Set<ConstraintViolation<?>> violations = exception.getConstraintViolations();
        
        Map<String, String> errors = new HashMap<>();
        for (ConstraintViolation<?> cv : violations) {
            errors.put(cv.getPropertyPath().toString(), cv.getMessage());
        }
        
        return Response.status(Response.Status.BAD_REQUEST)
                       .entity(errors)
                       .build();
    }
}
```

---

## 9. Projektstruktur

```
school_app/
├── pom.xml                   # Maven Dependencies
├── init.sql                  # Database Schema + Sample Data
├── src/main/
│   ├── java/org/schoolapp/
│   │   ├── model/           # JPA Entities
│   │   │   ├── User.java    # Abstract Base Class
│   │   │   ├── Student.java # Child Entity
│   │   │   └── Teacher.java # Child Entity
│   │   ├── dto/             # Data Transfer Objects
│   │   │   ├── StudentDTO.java
│   │   │   └── TeacherDTO.java
│   │   ├── service/         # Business Logic Layer
│   │   │   ├── StudentService.java
│   │   │   └── TeacherService.java
│   │   ├── resource/        # REST API Layer
│   │   │   ├── StudentResource.java
│   │   │   └── TeacherResource.java
│   │   ├── mapper/          # Entity ↔ DTO Mappers
│   │   │   └── EntityMapper.java
│   │   └── exception/       # Error Handling
│   │       └── ValidationExceptionMapper.java
│   └── resources/
│       └── application.properties  # Config
└── frontend/
    └── formulare.html       # PrimeFaces Formular
```

---

## 10. Build & Run

```bash
# Datenbank initialisieren
psql -U postgres -d school_db -f init.sql

# Maven Build
mvn clean install

# Quarkus Development Mode (Hot Reload)
mvn quarkus:dev

# API wird verfügbar unter http://localhost:8082
```

---

## Best Practices – Zusammenfassung

| Layer | Pattern | Nutzen |
|-------|---------|--------|
| **Entity** | JPA Annotations | ORM Mapping, Inheritance |
| **DTO** | Only public data | API Entkopplung, Validation |
| **Service** | @ApplicationScoped, @Transactional | Business Logic, Transaction Management |
| **Resource** | JAX-RS (@Path, @GET, @POST) | RESTful API mit HTTP Status |
| **Mapper** | Manual oder MapStruct | Clean Conversion Logic |
| **Exception** | ExceptionMapper | Standardisierte Error Responses |
| **Validation** | @Valid + @NotBlank etc | Input Validation + Type Safety |

---

**Nächste Schritte:**
1. ✅ Database Schema mit `init.sql` erstellen
2. ✅ PrimeFaces Formulare implementieren (`formulare.html`)
3. ✅ Frontend JavaScript für API-Calls hinzufügen
4. ✅ Unit Tests für Service Layer schreiben
5. ✅ Integration Tests für REST Endpoints schreiben
