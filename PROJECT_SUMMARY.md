# 📚 School App – Projekt-Zusammenfassung

## Projektbeschreibung
Eine vollständige **Quarkus REST API Anwendung** zur Verwaltung von **Studenten, Lehrern und Personal** mit PostgreSQL-Datenbank und moderner Web-UI.

---

## Technologie-Stack
| Komponente | Version/Details |
|------------|-----------------|
| **Framework** | Quarkus 3.8.2 |
| **Java** | 21 LTS |
| **Build-Tool** | Maven 3.9+ |
| **Datenbank** | PostgreSQL 12+ |
| **ORM** | Hibernate ORM (Auto-Schema-Generierung) |
| **REST** | RESTEasy + Jackson (JSON) |
| **Frontend** | Pure HTML5, CSS3, Vanilla JavaScript |
| **Port** | 8082 |

---

## Projektstruktur
```
school_app/
├── pom.xml                          # Maven-Konfiguration
├── init.sql                         # Datenbank-Initialisierung
├── README.md                        # Dokumentation
├── PROJECT_SUMMARY.md               # Diese Datei
├── frontend/
│   ├── index.html                   # Einfache HTML-Version
│   └── dashboard.html               # Ursprüngliche Dashboard-Kopie
└── src/main/
    ├── java/org/schoolapp/
    │   ├── model/
    │   │   ├── Student.java         # JPA Entity: id, name, email, klasse
    │   │   ├── Teacher.java         # JPA Entity: id, name, email, subject
    │   │   └── Staff.java           # JPA Entity: id, name, email, role
    │   ├── service/
    │   │   ├── StudentService.java  # CRUD-Logik für Studenten
    │   │   ├── TeacherService.java  # CRUD-Logik für Lehrer
    │   │   └── StaffService.java    # CRUD-Logik für Personal
    │   └── resource/
    │       ├── StudentResource.java # REST: /students
    │       ├── TeacherResource.java # REST: /teachers
    │       └── StaffResource.java   # REST: /staff
    └── resources/
        ├── application.properties   # DB-Konfiguration, Port 8082
        └── META-INF/resources/
            └── dashboard.html       # Haupt-Web-UI (von Quarkus serviert)
```

---

## REST API Endpunkte
| Methode | Endpoint | Beschreibung |
|---------|----------|--------------|
| GET | `/students` | Alle Studenten abrufen |
| POST | `/students` | Neuen Studenten erstellen |
| PUT | `/students/{id}` | Studenten aktualisieren |
| DELETE | `/students/{id}` | Studenten löschen |
| GET | `/teachers` | Alle Lehrer abrufen |
| POST | `/teachers` | Neuen Lehrer erstellen |
| PUT | `/teachers/{id}` | Lehrer aktualisieren |
| DELETE | `/teachers/{id}` | Lehrer löschen |
| GET | `/staff` | Alles Personal abrufen |
| POST | `/staff` | Neues Personal erstellen |
| PUT | `/staff/{id}` | Personal aktualisieren |
| DELETE | `/staff/{id}` | Personal löschen |

---

## Web-UI Features (dashboard.html)
- ✅ **Navigation**: Sidebar mit Dashboard, Studenten, Lehrer, Personal
- ✅ **Dashboard**: Statistik-Karten mit Anzahl aller Einträge
- ✅ **Formulare**: Neue Einträge hinzufügen (Name, Email, Klasse/Fach/Position)
- ✅ **Datentabellen**: Alle Einträge mit ID, Name, Email, Details
- ✅ **Edit-Modal**: Alle Felder bearbeitbar (Name, Email, Klasse/Fach/Position)
- ✅ **Delete-Modal**: Bestätigungs-Dialog vor dem Löschen
- ✅ **Alerts**: Erfolgs-/Fehlermeldungen
- ✅ **Responsive Design**: Mobile-freundlich
- ✅ **Modernes Design**: Gradient-Theme (Lila/Blau)

---

## Datenbank-Konfiguration
```properties
# application.properties
quarkus.datasource.db-kind=postgresql
quarkus.datasource.username=postgres
quarkus.datasource.password=madil3
quarkus.datasource.jdbc.url=jdbc:postgresql://localhost:5432/school_db
quarkus.hibernate-orm.database.generation=update
quarkus.http.port=8082
```

---

## Setup & Start

### Voraussetzungen
- Java 21 LTS installiert
- Maven 3.9+ installiert
- PostgreSQL 12+ läuft auf localhost:5432

### Schritte
```powershell
# 1. PostgreSQL-Datenbank erstellen
psql -U postgres -c "CREATE DATABASE school_db;"

# 2. Optional: Tabellen initialisieren
psql -U postgres -d school_db -f init.sql

# 3. Projekt starten
cd C:\Users\vedde\workspace\school_app
mvn quarkus:dev

# 4. Browser öffnen
# http://localhost:8082/dashboard.html
```

---

## Gelöste Probleme
1. ✅ Java 25 → Java 21 Kompatibilität (Byte Buddy)
2. ✅ pom.xml Plugin-Konfiguration für `quarkus:dev`
3. ✅ Jackson-Dependency für JSON-Serialisierung
4. ✅ PrimeFaces entfernt (nicht kompatibel mit Quarkus)
5. ✅ Modal-Dialoge für Edit (alle Felder editierbar)
6. ✅ Modal-Dialog für Delete-Bestätigung

---

## Geplante Features
- [ ] Clientseitige Formularvalidierung (E-Mail-Format, Pflichtfelder)
- [ ] Suche/Filter für Tabellen
- [ ] Undo für Löschvorgänge
- [ ] Pagination für große Datensätze

---

## Prompt für Weiterentwicklung

Wenn du das Projekt später fortsetzen möchtest, nutze diesen Prompt:

```
Ich habe eine Quarkus REST API Anwendung (school_app) mit:
- Backend: Quarkus 3.8.2, Java 21, Hibernate ORM, PostgreSQL
- Frontend: HTML/CSS/JavaScript Dashboard (dashboard.html)
- Entities: Student (name, email, klasse), Teacher (name, email, subject), Staff (name, email, role)
- REST Endpoints: /students, /teachers, /staff (GET, POST, PUT, DELETE)
- UI: Modal-Dialoge für Edit (alle Felder) und Delete-Bestätigung
- Port: 8082

Projektpfad: C:\Users\vedde\workspace\school_app
Dashboard: src/main/resources/META-INF/resources/dashboard.html

Nächste geplante Features:
1. Clientseitige Formularvalidierung
2. Suche/Filter für Tabellen
3. Undo für Löschvorgänge
4. Pagination
```

---

**Projekt-Status: ✅ Vollständig funktionsfähig**

*Erstellt: 4. Dezember 2025*
