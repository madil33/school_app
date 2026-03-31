# 🏗️ 3-Schichten-Architektur – Detaillierte Erklärung

## Warum Layer-Architektur?

```
❌ FALSCH (Monolitisch): Alle Logik in einer Klasse
✅ RICHTIG (Layered): Klare Separation of Concerns
```

### Vorteile
- **Testbarkeit**: Jede Schicht kann isoliert getestet werden
- **Wartbarkeit**: Änderungen beeinflussen nur eine Schicht
- **Skalierbarkeit**: Schichten können verteilt werden (REST auf Server 1, DB auf Server 2)
- **Wiederverwendbarkeit**: Service-Logik kann von mehreren Clients (Web, Mobile) genutzt werden

---

## 1️⃣ PRESENTATION LAYER (Frontend)

### Was?
- HTML/CSS/JavaScript Benutzeroberfläche
- HTTP-Requests an REST API

### Dateien
```
frontend/
├── formulare.html    ← Student CRUD Form
├── index.html        ← Landing Page
└── dashboard.html    ← Dashboard
```

### Beispiel (formulare.html)
```html
<form id="studentForm">
    <input id="name" placeholder="Name eingeben">
    <input id="email" type="email">
    <select id="klasse">
        <option value="10A">10A</option>
    </select>
    <button onclick="saveStudent()">Speichern</button>
</form>

<script>
    async function saveStudent() {
        const student = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            klasse: document.getElementById('klasse').value
        };
        
        // HTTP POST zum Resource Layer
        const response = await fetch('/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(student)
        });
        
        if (response.ok) {
            alert('Student erstellt!');
            loadStudents();  // Refresh Liste
        }
    }
</script>
```

---

## 2️⃣ RESOURCE LAYER (REST API)

### Was?
- HTTP Endpoints (@Path, @GET, @POST, @PUT, @DELETE)
- Konvertiert HTTP Request → Business Logic
- Response mit korrektem HTTP Status Code

### Dateien
```
src/main/java/org/schoolapp/resource/
├── StudentResource.java
├── TeacherResource.java
└── StaffResource.java
```

### Architecture
```java
@Path("/students")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StudentResource {
    
    @Inject
    StudentService service;     // ← Dependency Injection
    
    @Inject
    EntityMapper mapper;        // ← DTO Conversion
    
    // ════════════════════════════════════════
    //  HTTP GET /students → Alle auflisten
    // ════════════════════════════════════════
    @GET
    public List<StudentDTO> list() {
        // 1. Service aufrufen
        List<Student> students = service.listAll();
        
        // 2. Entity → DTO konvertieren
        return mapper.toStudentDTOList(students);
        
        // 3. REST Framework sendet JSON Response (200 OK)
    }
    
    // ════════════════════════════════════════
    //  HTTP POST /students → Neuen erstellen
    // ════════════════════════════════════════
    @POST
    public Response add(@Valid StudentDTO dto) {  // @Valid = Validierung
        try {
            // 1. DTO validieren (Bean Validation)
            if (dto == null) 
                return Response.status(400).build();
            
            // 2. DTO → Entity konvertieren
            Student entity = mapper.toEntity(dto);
            
            // 3. Service (Business Logic)
            Student saved = service.add(entity);
            
            // 4. Response mit 201 CREATED Status
            return Response.status(Response.Status.CREATED)
                          .entity(mapper.toDTO(saved))
                          .build();
        } catch (Exception e) {
            return Response.status(500).entity(e.getMessage()).build();
        }
    }
    
    // ════════════════════════════════════════
    //  HTTP PUT /students/{id} → Aktualisieren
    // ════════════════════════════════════════
    @PUT
    @Path("/{id}")
    public Response update(
            @PathParam("id") Long id,
            @Valid StudentDTO dto) {
        
        // 1. Service aufrufen
        Student updated = service.update(id, mapper.toEntity(dto));
        
        if (updated == null)
            return Response.status(404).build();  // 404 Not Found
        
        // 2. Entity → DTO
        return Response.ok(mapper.toDTO(updated)).build();  // 200 OK
    }
    
    // ════════════════════════════════════════
    //  HTTP DELETE /students/{id} → Löschen
    // ════════════════════════════════════════
    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Long id) {
        
        // 1. Service aufrufen
        boolean deleted = service.delete(id);
        
        if (!deleted)
            return Response.status(404).build();  // 404 Not Found
        
        // 2. Response ohne Body (204 No Content)
        return Response.noContent().build();
    }
}
```

### HTTP Status Codes

| Code | Bedeutung | Beispiel |
|------|-----------|----------|
| **200** | OK | GET erfolgreich |
| **201** | Created | POST erfolgreich, Ressource erstellt |
| **204** | No Content | DELETE erfolgreich, keine Response |
| **400** | Bad Request | Validierungsfehler |
| **404** | Not Found | Ressource existiert nicht |
| **500** | Server Error | Unerwarteter Fehler |

---

## 3️⃣ SERVICE LAYER (Business Logic)

### Was?
- **Zentrale Business Logic** (Berechnungen, Validierungen)
- **Transaction Management** (@Transactional)
- **Fehlerbehandlung** (nicht HTTP, sondern fachlich)

### Dateien
```
src/main/java/org/schoolapp/service/
├── StudentService.java
├── TeacherService.java
└── StaffService.java
```

### Architecture
```java
@ApplicationScoped  // ← Container managed, Singleton
public class StudentService {
    
    @Inject
    EntityManager em;  // ← JPA Entity Manager (Hibernate)
    
    // ════════════════════════════════════════
    //  CREATE (INSERT)
    // ════════════════════════════════════════
    @Transactional  // ← Atomare DB-Operation
    public Student add(Student student) {
        // Validierung & Business Rules
        if (student.getName().isBlank())
            throw new IllegalArgumentException("Name erforderlich");
        
        // Email Uniqueness Check
        Student existing = findByEmail(student.getEmail());
        if (existing != null)
            throw new IllegalArgumentException("Email existiert bereits");
        
        // Persist (Insert in DB)
        em.persist(student);
        
        // JPA flusht automatisch bei @Transactional Commit
        return student;
    }
    
    // ════════════════════════════════════════
    //  READ (SELECT)
    // ════════════════════════════════════════
    public Student findById(Long id) {
        return em.find(Student.class, id);
    }
    
    public List<Student> listAll() {
        return em.createQuery(
            "SELECT s FROM Student s ORDER BY s.name",
            Student.class
        ).getResultList();
    }
    
    public Student findByEmail(String email) {
        return em.createQuery(
            "SELECT s FROM Student s WHERE s.email = ?1",
            Student.class
        ).setParameter(1, email)
         .getResultStream()
         .findFirst()
         .orElse(null);
    }
    
    // ════════════════════════════════════════
    //  UPDATE (UPDATE)
    // ════════════════════════════════════════
    @Transactional
    public Student update(Long id, Student newData) {
        // Find existing
        Student existing = em.find(Student.class, id);
        if (existing == null)
            return null;  // ← Resource Layer handled 404
        
        // Update only non-null fields
        if (newData.getName() != null)
            existing.setName(newData.getName());
        if (newData.getEmail() != null)
            existing.setEmail(newData.getEmail());
        if (newData.getKlasse() != null)
            existing.setKlasse(newData.getKlasse());
        
        // JPA tracks changes, flush on commit
        return existing;
    }
    
    // ════════════════════════════════════════
    //  DELETE (DELETE)
    // ════════════════════════════════════════
    @Transactional
    public boolean delete(Long id) {
        Student student = em.find(Student.class, id);
        if (student == null)
            return false;  // ← Resource Layer handled 404
        
        em.remove(student);
        return true;
    }
    
    // ════════════════════════════════════════
    //  CUSTOM BUSINESS LOGIC
    // ════════════════════════════════════════
    @Transactional
    public void enrollStudentInClass(Long studentId, String klasse) {
        Student student = em.find(Student.class, studentId);
        if (student == null)
            throw new IllegalArgumentException("Student nicht gefunden");
        
        // Business Rule: Nur max 30 Studenten pro Klasse
        long countInClass = em.createQuery(
            "SELECT COUNT(s) FROM Student s WHERE s.klasse = ?1",
            Long.class
        ).setParameter(1, klasse)
         .getSingleResult();
        
        if (countInClass >= 30)
            throw new IllegalStateException("Klasse ist voll!");
        
        student.setKlasse(klasse);
    }
}
```

### @Transactional Magic
```java
@Transactional
public void updateStudent(Long id, StudentDTO dto) {
    Student s = em.find(Student.class, id);
    s.setName(dto.getName());      // ← Änderung gemerkt
    
    // Kein em.merge() nötig! JPA tracked Änderungen
    // Bei Methoden-Ende → Transaction COMMIT → SQL UPDATE
}
```

---

## 4️⃣ PERSISTENCE LAYER (JPA/Hibernate)

### Was?
- **JPA @Entity Classes** (Object-Relational Mapping)
- **Inheritance Strategies**
- **Validation Annotations**

### Dateien
```
src/main/java/org/schoolapp/model/
├── User.java          ← Abstract Base (Inheritance)
├── Student.java       ← extends User
├── Teacher.java       ← extends User
└── Staff.java         ← Standalone Entity
```

### Entity Inheritance Strategie

```
┌─────────────────────────────────────────┐
│ Joined Table Inheritance                │
├─────────────────────────────────────────┤
│ @Inheritance(strategy =                 │
│   InheritanceType.JOINED)               │
│                                         │
│ Pros:                                   │
│ ✅ Normale Datenbank Design             │
│ ✅ Keine Redundanten Spalten            │
│ ✅ Relational Modell sauber             │
│                                         │
│ Cons:                                   │
│ ❌ JOINs mehrerer Tabellen              │
│ ❌ Leicht komplexere Queries            │
└─────────────────────────────────────────┘

Database Schema:
┌──────────────────────┐
│  user_account        │
├──────────────────────┤
│ id (PK)              │
│ user_type (DISC)     │
│ name                 │
│ email                │
│ created_at           │
└──────────────────────┘
         ▲       ▲
    JOIN │       │ JOIN
         │       │
    ┌────┴──┐ ┌─┴────┐
    │student│ │teacher│
    ├───────┤ ├───────┤
    │user_id│ │user_id│
    │klasse │ │subject│
    │matrik │ │       │
    └───────┘ └───────┘
```

### Entity Klasse
```java
@Entity
@Table(name = "user_account")
@Inheritance(strategy = InheritanceType.JOINED)
@DiscriminatorColumn(name = "user_type")  // ← Typunterscheidung
public abstract class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Name erforderlich")
    private String name;
    
    @Email(message = "Ungültige Email")
    private String email;
    
    private Long createdAt = System.currentTimeMillis();
}

@Entity
@Table(name = "student")
@PrimaryKeyJoinColumn(name = "user_id")  // ← FK zu user_account
public class Student extends User {
    
    @NotBlank
    private String klasse;
    
    private String matrikelnummer;
}
```

---

## 5️⃣ DTO LAYER (Data Transfer)

### Was?
- **Schmale Interfaces** zwischen Services und Clients
- **Validierung auf API-Ebene** (@NotBlank, @Email)
- **Entkopplung** von Entity-Struktur

### Warum DTOs?

```
❌ FALSCH: Direct Entity in Response
@GET
public Student getStudent(Long id) {
    return em.find(Student.class, id);
}

Problem:
- Lazy Loading Fehler (Hibernate)
- Entity-Internal Details exponiert (@OneToMany, @ManyToOne)
- Cannot deserialize ohne Session
- Security: Passwords, Hashes exponiert


✅ RICHTIG: Mit DTO
@GET
public StudentDTO getStudent(Long id) {
    Student entity = em.find(Student.class, id);
    return mapper.toDTO(entity);  // ← Nur public fields
}

Vorteil:
- Clean API Contract
- API-Versioning ohne Entity-Änderung
- Security durch Feldfilterung
```

### StudentDTO Beispiel
```java
public class StudentDTO {
    
    private Long id;
    
    @NotBlank(message = "Name erforderlich")
    @Size(min = 2, max = 100)
    private String name;
    
    @NotBlank
    @Email
    private String email;
    
    @NotBlank
    private String klasse;
    
    private String matrikelnummer;
    
    // No @OneToMany, No lazy loaded relations
    // No Passwords, Hashes, Internal Fields
}
```

---

## 6️⃣ MAPPER LAYER (Conversion)

### Was?
- Entity ↔ DTO Konvertierung
- Zentrale Mapping-Logik

### Implementationen

#### 1. Manual Mapping (Simpel, Type-Safe)
```java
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
```

#### 2. MapStruct (Code-Generation, Performant)
```java
@Mapper(componentModel = "cdi")
public interface StudentMapper {
    
    @Mapping(source = "klasse", target = "klasse")
    StudentDTO toDTO(Student entity);
    
    @Mapping(source = "klasse", target = "klasse")
    Student toEntity(StudentDTO dto);
}
```

#### 3. Jakarta Mapping CDI
```java
public <S, D> List<D> mapList(List<S> source, Class<D> targetClass) {
    return source.stream()
                 .map(s -> mapObject(s, targetClass))
                 .collect(Collectors.toList());
}
```

---

## 🧪 Testing Layer

### Unit Tests (Service)
```java
@QuarkusTest
public class StudentServiceTest {
    
    @Inject
    StudentService service;
    
    @Test
    void testAdd() {
        Student s = new Student("Test", "test@ex.com", "10A");
        Student saved = service.add(s);
        assertNotNull(saved.getId());
    }
}
```

### Integration Tests (REST)
```java
@QuarkusTest
public class StudentResourceIT {
    
    @Test
    void testListStudents() {
        given()
            .when().get("/students")
            .then()
            .statusCode(200)
            .body("size()", greaterThan(0));
    }
}
```

---

## 📊 Zusammenfassung: Request-Flow

```
1. BROWSER: User füllt Form (formulare.html)
        ↓
2. JAVASCRIPT: Macht REST Call
   fetch('/students', { method: 'POST', body: JSON })
        ↓
3. RESOURCE LAYER (@POST /students)
   - HTTP Request empfangen
   - @Valid Validierung
   - StudentDTO extrahiert
        ↓
4. MAPPER: StudentDTO → Student Entity
   mapper.toEntity(dto)
        ↓
5. SERVICE LAYER (studentService.add)
   - Business Logic
   - Validierung
   - EntityManager.persist()
        ↓
6. PERSISTENCE (JPA/Hibernate)
   - SQL INSERT generiert
   - PostgreSQL ausgeführt
   - @Transactional Commit
        ↓
7. RESPONSE: Entity → DTO
   mapper.toDTO(saved)
        ↓
8. HTTP RESPONSE (201 Created)
   { "id": 1, "name": "Max", ... }
        ↓
9. JAVASCRIPT: Response verarbeitet
   if (response.ok) { loadStudents(); }
        ↓
10. UI: Tabelle aktualisiert
```

---

## ✅ Best Practices Checklist

- [ ] **Separation of Concerns**: Jede Klasse hat eine Aufgabe
- [ ] **Dependency Injection**: @Inject für Abhängigkeiten
- [ ] **Transactions**: @Transactional für DB-Operationen
- [ ] **Validation**: @Valid & @NotBlank auf DTOs
- [ ] **Error Handling**: ExceptionMapper für HTTP Status
- [ ] **Logging**: Log critical operations
- [ ] **Testing**: Unit + Integration Tests
- [ ] **Documentation**: JavaDoc Comments
- [ ] **Security**: No passwords in entities
- [ ] **Performance**: Lazy loading, N+1 queries vermeiden
