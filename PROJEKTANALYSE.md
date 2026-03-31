# 📚 Vollständige Projektanalyse: School App

## Für Anfänger - Schritt für Schritt erklärt

---

## 🏗️ 1. ARCHITEKTUR ÜBERSICHT

### Was ist eine 3-Schichten-Architektur?

Diese App folgt dem **3-Schichten-Modell** - ein fundamentales Konzept in der Softwareentwicklung:

```
┌─────────────────────────────────────────────────────────────────┐
│                     🖥️ FRONTEND (React)                        │
│                   Was der Benutzer sieht                        │
│         Browser → localhost:3000 → Benutzeroberfläche           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP Requests (GET, POST, PUT, DELETE)
                              │ JSON Daten
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  🔧 BACKEND (Quarkus/Java)                      │
│                                                                 │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐           │
│  │  Resource   │ → │   Service   │ → │    Model    │           │
│  │ (REST API)  │   │  (Logik)    │   │  (Daten)    │           │
│  └─────────────┘   └─────────────┘   └─────────────┘           │
│       localhost:8082                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ SQL Queries (SELECT, INSERT, UPDATE, DELETE)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   🗄️ DATENBANK (PostgreSQL)                     │
│              Wo die Daten dauerhaft gespeichert werden          │
│                      localhost:5432                             │
└─────────────────────────────────────────────────────────────────┘
```

### Warum 3 Schichten?
- **Trennung der Verantwortlichkeiten**: Jede Schicht hat eine klare Aufgabe
- **Wartbarkeit**: Änderungen in einer Schicht beeinflussen nicht die anderen
- **Testbarkeit**: Jede Schicht kann einzeln getestet werden
- **Wiederverwendbarkeit**: Frontend kann ausgetauscht werden (z.B. Mobile App)

---

## 📁 2. PROJEKTSTRUKTUR

```
school_app/
│
├── 📂 src/main/java/org/schoolapp/     ← JAVA BACKEND CODE
│   │
│   ├── 📂 model/                        ← SCHICHT 1: Datenmodelle
│   │   ├── Student.java                 ← Studentenklasse
│   │   ├── Teacher.java                 ← Lehrerklasse
│   │   └── Staff.java                   ← Personalklasse
│   │
│   ├── 📂 service/                      ← SCHICHT 2: Geschäftslogik
│   │   ├── StudentService.java          ← CRUD für Studenten
│   │   ├── TeacherService.java          ← CRUD für Lehrer
│   │   └── StaffService.java            ← CRUD für Personal
│   │
│   └── 📂 resource/                     ← SCHICHT 3: REST API Endpunkte
│       ├── StudentResource.java         ← /students Endpunkte
│       ├── TeacherResource.java         ← /teachers Endpunkte
│       └── StaffResource.java           ← /staff Endpunkte
│
├── 📂 src/main/resources/
│   └── application.properties           ← Konfiguration (DB, Port, CORS)
│
├── 📂 react-frontend/src/               ← REACT FRONTEND CODE
│   │
│   ├── 📂 components/                   ← UI Komponenten
│   │   ├── Dashboard.tsx                ← Startseite
│   │   ├── Login.tsx                    ← Anmeldeformular
│   │   ├── StudentList.tsx              ← Studentenverwaltung
│   │   ├── TeacherList.tsx              ← Lehrerverwaltung
│   │   └── StaffList.tsx                ← Personalverwaltung
│   │
│   ├── 📂 context/                      ← React Context (globaler State)
│   │   └── AuthContext.tsx              ← Login-Zustand verwalten
│   │
│   ├── 📂 services/                     ← API Aufrufe
│   │   └── api.ts                       ← Axios HTTP Client
│   │
│   ├── types.ts                         ← TypeScript Typdefinitionen
│   └── App.tsx                          ← Hauptkomponente mit Routing
│
├── pom.xml                              ← Maven Konfiguration (Backend)
├── package.json                         ← NPM Konfiguration (Frontend)
└── init.sql                             ← Datenbank Schema
```

---

## 🎯 3. BACKEND: JAVA/QUARKUS KLASSEN IM DETAIL

### 3.1 MODEL SCHICHT - Die Datenklassen

**Was sind Models?**
Models sind Java-Klassen, die die Struktur unserer Daten definieren. Sie entsprechen 1:1 den Tabellen in der Datenbank.

#### `Student.java` - Detaillierte Analyse

```java
package org.schoolapp.model;

// Imports: Bibliotheken die wir brauchen
import jakarta.persistence.Entity;           // Markiert Klasse als DB-Tabelle
import jakarta.persistence.GeneratedValue;   // Auto-ID
import jakarta.persistence.GenerationType;   // ID-Strategie
import jakarta.persistence.Id;               // Primärschlüssel

@Entity  // ← ANNOTATION: "Diese Klasse ist eine Datenbank-Tabelle"
public class Student {
    
    @Id  // ← "Dies ist der Primärschlüssel"
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // ← "ID wird automatisch erhöht"
    private Long id;        // Eindeutige ID (1, 2, 3, ...)
    
    private String name;    // Vollständiger Name
    private String email;   // E-Mail Adresse
    private String klasse;  // Schulklasse (z.B. "10A")

    // ═══════════════════════════════════════════════════════════
    // GETTER & SETTER - Zugriffsmethoden auf private Felder
    // ═══════════════════════════════════════════════════════════
    
    // GETTER: Wert lesen
    public Long getId() { 
        return id; 
    }
    
    // SETTER: Wert setzen
    public void setId(Long id) { 
        this.id = id; 
    }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getKlasse() { return klasse; }
    public void setKlasse(String klasse) { this.klasse = klasse; }
}
```

**Ergebnis in der Datenbank:**
```
┌──────────────────────────────────────────────────────┐
│                    student (Tabelle)                 │
├──────┬──────────────┬────────────────────┬──────────┤
│ id   │ name         │ email              │ klasse   │
├──────┼──────────────┼────────────────────┼──────────┤
│ 1    │ Max Müller   │ max@schule.de      │ 10A      │
│ 2    │ Anna Schmidt │ anna@schule.de     │ 10B      │
└──────┴──────────────┴────────────────────┴──────────┘
```

#### Klassenvergleich: Was ist unterschiedlich?

| Klasse    | Gemeinsame Felder      | Spezifisches Feld |
|-----------|------------------------|-------------------|
| Student   | id, name, email        | `klasse` (10A, 10B) |
| Teacher   | id, name, email        | `subject` (Mathe, Physik) |
| Staff     | id, name, email        | `role` (Hausmeister, Sekretärin) |

---

### 3.2 SERVICE SCHICHT - Die Geschäftslogik

**Was sind Services?**
Services enthalten die Geschäftslogik - die Regeln und Operationen, die mit den Daten ausgeführt werden (CRUD = Create, Read, Update, Delete).

#### `StudentService.java` - Detaillierte Analyse

```java
package org.schoolapp.service;

// Imports
import jakarta.enterprise.context.ApplicationScoped;  // Singleton
import jakarta.inject.Inject;                          // Dependency Injection
import jakarta.persistence.EntityManager;              // DB-Zugriff
import jakarta.transaction.Transactional;              // DB-Transaktionen
import java.util.List;
import org.schoolapp.model.Student;

@ApplicationScoped  // ← "Erstelle nur EINE Instanz dieser Klasse für die gesamte App"
public class StudentService {
    
    @Inject  // ← DEPENDENCY INJECTION: "Quarkus, gib mir den EntityManager!"
    EntityManager em;  // Vermittler zwischen Java und Datenbank
    
    // ═══════════════════════════════════════════════════════════
    // CREATE - Neuen Studenten erstellen
    // ═══════════════════════════════════════════════════════════
    @Transactional  // ← "Wenn ein Fehler passiert, mache alles rückgängig"
    public Student add(Student student) {
        em.persist(student);  // persist = In Datenbank speichern
        return student;       // Gibt Student mit generierter ID zurück
    }
    
    // ═══════════════════════════════════════════════════════════
    // READ - Alle Studenten auslesen
    // ═══════════════════════════════════════════════════════════
    public List<Student> listAll() {
        // JPQL Query: "Hole alle Einträge aus Student-Tabelle"
        return em.createQuery("from Student", Student.class)
                 .getResultList();
    }
    
    // ═══════════════════════════════════════════════════════════
    // UPDATE - Studenten aktualisieren
    // ═══════════════════════════════════════════════════════════
    @Transactional
    public Student update(Long id, Student student) {
        // 1. Finde den existierenden Studenten
        Student entity = em.find(Student.class, id);
        
        if (entity == null) return null;  // Nicht gefunden
        
        // 2. Aktualisiere die Felder
        entity.setName(student.getName());
        entity.setEmail(student.getEmail());
        entity.setKlasse(student.getKlasse());
        
        // 3. Hibernate speichert automatisch (dirty checking)
        return entity;
    }
    
    // ═══════════════════════════════════════════════════════════
    // DELETE - Studenten löschen
    // ═══════════════════════════════════════════════════════════
    @Transactional
    public boolean delete(Long id) {
        Student entity = em.find(Student.class, id);
        
        if (entity == null) return false;  // Nicht gefunden
        
        em.remove(entity);  // Aus Datenbank löschen
        return true;
    }
}
```

**Wichtige Konzepte:**

| Konzept | Symbol | Bedeutung |
|---------|--------|-----------|
| `@ApplicationScoped` | 🔵 | Singleton - nur eine Instanz |
| `@Inject` | 💉 | Dependency Injection - Quarkus liefert Objekt |
| `@Transactional` | 🔄 | Atomare Operation - alles oder nichts |
| `EntityManager` | 🗄️ | Brücke zwischen Java und Datenbank |

---

### 3.3 RESOURCE SCHICHT - Die REST API

**Was sind Resources?**
Resources definieren die HTTP-Endpunkte - die URLs über die das Frontend mit dem Backend kommuniziert.

#### `StudentResource.java` - Detaillierte Analyse

```java
package org.schoolapp.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;                    // REST Annotations
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import org.schoolapp.model.Student;
import org.schoolapp.service.StudentService;

@Path("/students")  // ← Basis-URL: http://localhost:8082/students
@Produces(MediaType.APPLICATION_JSON)  // ← Antwortet mit JSON
@Consumes(MediaType.APPLICATION_JSON)  // ← Erwartet JSON
public class StudentResource {
    
    @Inject
    StudentService studentService;  // ← Service wird injiziert
    
    // ═══════════════════════════════════════════════════════════
    // GET /students - Alle Studenten auflisten
    // ═══════════════════════════════════════════════════════════
    @GET  // HTTP GET Methode
    public List<Student> list() {
        return studentService.listAll();
    }
    
    // ═══════════════════════════════════════════════════════════
    // POST /students - Neuen Studenten erstellen
    // ═══════════════════════════════════════════════════════════
    @POST  // HTTP POST Methode
    public Student add(Student student) {
        return studentService.add(student);
    }
    
    // ═══════════════════════════════════════════════════════════
    // PUT /students/{id} - Studenten aktualisieren
    // ═══════════════════════════════════════════════════════════
    @PUT
    @Path("/{id}")  // ← Variable in der URL: /students/1
    public Student update(@PathParam("id") Long id, Student student) {
        Student entity = studentService.update(id, student);
        if (entity == null) throw new NotFoundException();
        return entity;
    }
    
    // ═══════════════════════════════════════════════════════════
    // DELETE /students/{id} - Studenten löschen
    // ═══════════════════════════════════════════════════════════
    @DELETE
    @Path("/{id}")
    public void delete(@PathParam("id") Long id) {
        boolean deleted = studentService.delete(id);
        if (!deleted) throw new NotFoundException();
    }
}
```

**HTTP Methoden Übersicht:**

| HTTP Methode | URL | Aktion | Beispiel |
|--------------|-----|--------|----------|
| `GET` | /students | Alle auflisten | Tabelle laden |
| `POST` | /students | Neu erstellen | Formular absenden |
| `PUT` | /students/1 | Aktualisieren | Bearbeiten speichern |
| `DELETE` | /students/1 | Löschen | Löschen-Button |

---

## 🔗 4. KLASSENBEZIEHUNGEN - UML DIAGRAMM

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND ARCHITEKTUR                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────┐        ┌──────────────────┐       ┌───────────────┐  │
│  │ StudentResource  │───────▶│ StudentService   │──────▶│   Student     │  │
│  │  (REST API)      │ ruft   │  (Geschäftslogik)│ nutzt │   (Model)     │  │
│  │                  │  auf   │                  │       │               │  │
│  │ @Path("/students")        │ @ApplicationScoped       │ @Entity       │  │
│  │ - list()         │        │ - listAll()      │       │ - id          │  │
│  │ - add()          │        │ - add()          │       │ - name        │  │
│  │ - update()       │        │ - update()       │       │ - email       │  │
│  │ - delete()       │        │ - delete()       │       │ - klasse      │  │
│  └──────────────────┘        └────────┬─────────┘       └───────────────┘  │
│                                       │                                     │
│  ┌──────────────────┐        ┌────────▼─────────┐       ┌───────────────┐  │
│  │ TeacherResource  │───────▶│ TeacherService   │──────▶│   Teacher     │  │
│  │                  │        │                  │       │               │  │
│  │ @Path("/teachers")        │ @ApplicationScoped       │ @Entity       │  │
│  │ - list()         │        │ - listAll()      │       │ - id          │  │
│  │ - add()          │        │ - add()          │       │ - name        │  │
│  │ - update()       │        │ - update()       │       │ - email       │  │
│  │ - delete()       │        │ - delete()       │       │ - subject     │  │
│  └──────────────────┘        └────────┬─────────┘       └───────────────┘  │
│                                       │                                     │
│  ┌──────────────────┐        ┌────────▼─────────┐       ┌───────────────┐  │
│  │ StaffResource    │───────▶│ StaffService     │──────▶│   Staff       │  │
│  │                  │        │                  │       │               │  │
│  │ @Path("/staff")           │ @ApplicationScoped       │ @Entity       │  │
│  │ - list()         │        │ - listAll()      │       │ - id          │  │
│  │ - add()          │        │ - add()          │       │ - name        │  │
│  │ - update()       │        │ - update()       │       │ - email       │  │
│  │ - delete()       │        │ - delete()       │       │ - role        │  │
│  └──────────────────┘        └────────┬─────────┘       └───────────────┘  │
│                                       │                                     │
│                              ┌────────▼─────────┐                           │
│                              │  EntityManager   │                           │
│                              │  (Hibernate)     │                           │
│                              │                  │                           │
│                              │ - persist()      │                           │
│                              │ - find()         │                           │
│                              │ - remove()       │                           │
│                              │ - createQuery()  │                           │
│                              └────────┬─────────┘                           │
│                                       │                                     │
│                                       │ JDBC                                │
│                                       ▼                                     │
│                              ┌──────────────────┐                           │
│                              │   PostgreSQL     │                           │
│                              │   (Datenbank)    │                           │
│                              └──────────────────┘                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🎨 5. FRONTEND: REACT/TYPESCRIPT KLASSEN IM DETAIL

### 5.1 TypeScript Typen (`types.ts`)

```typescript
// ═══════════════════════════════════════════════════════════
// INTERFACES - Definieren die Struktur der Daten
// Müssen mit den Java Models übereinstimmen!
// ═══════════════════════════════════════════════════════════

// Entspricht Student.java
export interface Student {
  id?: number;     // Optional (?) weil bei "Neu" noch keine ID
  name: string;
  email: string;
  klasse: string;
}

// Entspricht Teacher.java
export interface Teacher {
  id?: number;
  name: string;
  email: string;
  subject: string;  // "subject" statt "klasse"
}

// Entspricht Staff.java
export interface Staff {
  id?: number;
  name: string;
  email: string;
  role: string;     // "role" statt "klasse"
}

// Benutzer-Typ für Login
export interface User {
  username: string;
  role: 'admin' | 'user';  // Nur diese zwei Werte erlaubt
  loginTime: string;
}

// Typ für den Authentication Context
export interface AuthContextType {
  user: User | null;           // Eingeloggter User oder null
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAdmin: () => boolean;
}
```

### 5.2 API Service (`api.ts`)

```typescript
import axios from 'axios';
import { Student, Teacher, Staff } from '../types';

const API_URL = 'http://localhost:8082';  // Backend URL

// ═══════════════════════════════════════════════════════════
// AXIOS INSTANZ - Vorkonfigurierter HTTP Client
// ═══════════════════════════════════════════════════════════
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',  // Wir senden JSON
  },
});

// ═══════════════════════════════════════════════════════════
// STUDENT API - HTTP Requests für /students
// ═══════════════════════════════════════════════════════════
export const studentApi = {
  // GET /students → Alle Studenten holen
  getAll: () => api.get<Student[]>('/students'),
  
  // GET /students/1 → Einen Studenten holen
  getById: (id: number) => api.get<Student>(`/students/${id}`),
  
  // POST /students → Neuen Studenten erstellen
  create: (student: Student) => api.post<Student>('/students', student),
  
  // PUT /students/1 → Studenten aktualisieren
  update: (id: number, student: Student) => 
    api.put<Student>(`/students/${id}`, student),
  
  // DELETE /students/1 → Studenten löschen
  delete: (id: number) => api.delete(`/students/${id}`),
};

// Gleiches Muster für Teacher und Staff...
```

**Request/Response Fluss:**

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    Frontend     │     │     Backend     │     │    Datenbank    │
│     (React)     │     │    (Quarkus)    │     │   (PostgreSQL)  │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         │ 1. GET /students      │                       │
         │──────────────────────▶│                       │
         │                       │ 2. SELECT * FROM student
         │                       │──────────────────────▶│
         │                       │                       │
         │                       │ 3. Ergebnis-Rows      │
         │                       │◀──────────────────────│
         │ 4. JSON Array         │                       │
         │◀──────────────────────│                       │
         │                       │                       │
         │ [{"id":1,"name":...}] │                       │
```

### 5.3 Auth Context (`AuthContext.tsx`)

```tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '../types';

// ═══════════════════════════════════════════════════════════
// 1. CONTEXT ERSTELLEN - "Globaler Zustand"
// ═══════════════════════════════════════════════════════════
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Feste Benutzer (in echter App: Datenbank!)
const USERS: Record<string, { password: string; role: 'admin' | 'user' }> = {
  admin: { password: 'admin123', role: 'admin' },
  user: { password: 'user123', role: 'user' },
};

// ═══════════════════════════════════════════════════════════
// 2. PROVIDER KOMPONENTE - Verteilt den Zustand an alle Kinder
// ═══════════════════════════════════════════════════════════
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Beim Laden: Gespeicherten User wiederherstellen
  useEffect(() => {
    const savedUser = localStorage.getItem('schoolAppUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Login-Funktion
  const login = (username: string, password: string): boolean => {
    const userConfig = USERS[username.toLowerCase()];
    
    if (userConfig && userConfig.password === password) {
      const newUser: User = {
        username,
        role: userConfig.role,
        loginTime: new Date().toISOString(),
      };
      setUser(newUser);
      localStorage.setItem('schoolAppUser', JSON.stringify(newUser));
      return true;  // Erfolgreich
    }
    return false;  // Fehlgeschlagen
  };

  // Logout-Funktion
  const logout = () => {
    setUser(null);
    localStorage.removeItem('schoolAppUser');
  };

  // Admin-Check
  const isAdmin = (): boolean => user?.role === 'admin';

  // Context bereitstellen
  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

// ═══════════════════════════════════════════════════════════
// 3. CUSTOM HOOK - Einfacher Zugriff auf den Context
// ═══════════════════════════════════════════════════════════
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

**Context Fluss:**

```
┌──────────────────────────────────────────────────────────────┐
│                        App.tsx                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                   AuthProvider                           │ │
│  │            user = { username: "admin", ... }            │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │                  AppContent                        │ │ │
│  │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐ │ │ │
│  │  │  │  Dashboard   │  │ StudentList  │  │  Login   │ │ │ │
│  │  │  │              │  │              │  │          │ │ │ │
│  │  │  │ useAuth() ───┼──┼─► user ◄────┼──┼─ useAuth()│ │ │ │
│  │  │  │              │  │              │  │          │ │ │ │
│  │  │  └──────────────┘  └──────────────┘  └──────────┘ │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

### 5.4 StudentList Komponente (Vereinfacht)

```tsx
import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';  // Fertige Tabellen-Komponente
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { studentApi } from '../services/api';
import { Student } from '../types';
import { useAuth } from '../context/AuthContext';

const StudentList: React.FC = () => {
  // ═══════════════════════════════════════════════════════════
  // STATE - Lokaler Komponentenzustand
  // ═══════════════════════════════════════════════════════════
  const [students, setStudents] = useState<Student[]>([]);    // Liste aller Studenten
  const [student, setStudent] = useState<Student>({           // Aktuell bearbeiteter Student
    name: '', email: '', klasse: '' 
  });
  const [dialogVisible, setDialogVisible] = useState(false);  // Dialog offen/zu
  const [isEdit, setIsEdit] = useState(false);               // Bearbeiten oder Neu
  const [loading, setLoading] = useState(true);              // Ladeanzeige
  
  const toast = useRef<Toast>(null);  // Referenz für Benachrichtigungen
  const { isAdmin } = useAuth();       // Admin-Status aus Context

  // ═══════════════════════════════════════════════════════════
  // EFFECTS - Seiteneffekte (Datenladen beim Start)
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    loadStudents();  // Einmal beim Laden der Komponente
  }, []);

  // ═══════════════════════════════════════════════════════════
  // API FUNKTIONEN
  // ═══════════════════════════════════════════════════════════
  
  // Alle Studenten laden
  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await studentApi.getAll();  // GET /students
      setStudents(response.data);
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Fehler',
        detail: 'Studenten konnten nicht geladen werden',
      });
    } finally {
      setLoading(false);
    }
  };

  // Neuen Studenten hinzufügen
  const addNewStudent = async () => {
    if (!student.name.trim()) {
      toast.current?.show({ severity: 'warn', summary: 'Warnung', detail: 'Name ist erforderlich' });
      return;
    }

    try {
      await studentApi.create(student);  // POST /students
      toast.current?.show({ severity: 'success', summary: 'Erfolg', detail: 'Student hinzugefügt' });
      setStudent({ name: '', email: '', klasse: '' });  // Formular zurücksetzen
      loadStudents();  // Liste neu laden
    } catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Fehler', detail: 'Fehler beim Hinzufügen' });
    }
  };

  // Studenten löschen
  const deleteStudent = async (rowData: Student) => {
    try {
      if (rowData.id) {
        await studentApi.delete(rowData.id);  // DELETE /students/1
        toast.current?.show({ severity: 'success', summary: 'Erfolg', detail: 'Student gelöscht' });
        loadStudents();
      }
    } catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Fehler', detail: 'Fehler beim Löschen' });
    }
  };

  // ═══════════════════════════════════════════════════════════
  // RENDER - Was angezeigt wird
  // ═══════════════════════════════════════════════════════════
  return (
    <div>
      <Toast ref={toast} />
      
      {/* Tabelle mit Daten */}
      <DataTable value={students} loading={loading}>
        <Column field="id" header="ID" />
        <Column field="name" header="Name" />
        <Column field="email" header="Email" />
        <Column field="klasse" header="Klasse" />
        {isAdmin() && <Column body={actionBodyTemplate} header="Aktionen" />}
      </DataTable>
      
      {/* Bearbeiten Dialog */}
      <Dialog visible={dialogVisible} onHide={() => setDialogVisible(false)}>
        <InputText 
          value={student.name} 
          onChange={(e) => setStudent({...student, name: e.target.value})} 
        />
        {/* ... weitere Felder */}
      </Dialog>
    </div>
  );
};
```

---

## 🔄 6. DATENFLUSS - VOLLSTÄNDIGES BEISPIEL

### Beispiel: Student erstellen

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ BENUTZERAKTION: Klick auf "Speichern" Button                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. REACT KOMPONENTE (StudentList.tsx)                                       │
│    ─────────────────────────────────────                                    │
│    const addNewStudent = async () => {                                      │
│      const newStudent = { name: "Max", email: "max@test.de", klasse: "10A" };│
│      await studentApi.create(newStudent);                                   │
│    }                                                                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2. API SERVICE (api.ts)                                                     │
│    ─────────────────────                                                    │
│    create: (student) => api.post('/students', student)                      │
│                                                                             │
│    HTTP Request:                                                            │
│    ┌─────────────────────────────────────────────────────────────────┐     │
│    │ POST http://localhost:8082/students                             │     │
│    │ Content-Type: application/json                                  │     │
│    │                                                                 │     │
│    │ {"name": "Max", "email": "max@test.de", "klasse": "10A"}       │     │
│    └─────────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP über Netzwerk
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3. REST RESOURCE (StudentResource.java)                                     │
│    ──────────────────────────────────────                                   │
│    @POST                                                                    │
│    public Student add(Student student) {    // student = JSON→Java Objekt  │
│        return studentService.add(student);                                  │
│    }                                                                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Methodenaufruf
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 4. SERVICE (StudentService.java)                                            │
│    ─────────────────────────────────                                        │
│    @Transactional                                                           │
│    public Student add(Student student) {                                    │
│        em.persist(student);  // An EntityManager übergeben                  │
│        return student;                                                      │
│    }                                                                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Hibernate ORM
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 5. ENTITYMANAGER / HIBERNATE                                                │
│    ──────────────────────────────                                           │
│    - Konvertiert Java-Objekt in SQL                                         │
│    - Generiert automatisch die ID                                           │
│                                                                             │
│    SQL wird generiert:                                                      │
│    ┌─────────────────────────────────────────────────────────────────┐     │
│    │ INSERT INTO student (name, email, klasse)                       │     │
│    │ VALUES ('Max', 'max@test.de', '10A')                            │     │
│    │ RETURNING id;                                                   │     │
│    └─────────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ JDBC
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 6. POSTGRESQL DATENBANK                                                     │
│    ─────────────────────────                                                │
│    - Speichert die Zeile                                                    │
│    - Generiert ID = 1                                                       │
│                                                                             │
│    Tabelle student:                                                         │
│    ┌──────┬───────┬──────────────┬────────┐                                │
│    │ id   │ name  │ email        │ klasse │                                │
│    ├──────┼───────┼──────────────┼────────┤                                │
│    │ 1    │ Max   │ max@test.de  │ 10A    │  ← NEU                         │
│    └──────┴───────┴──────────────┴────────┘                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Rückweg (Response)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 7. ZURÜCK ZUM FRONTEND                                                      │
│    ───────────────────────                                                  │
│    HTTP Response:                                                           │
│    ┌─────────────────────────────────────────────────────────────────┐     │
│    │ 200 OK                                                          │     │
│    │ Content-Type: application/json                                  │     │
│    │                                                                 │     │
│    │ {"id": 1, "name": "Max", "email": "max@test.de", "klasse": "10A"}│     │
│    └─────────────────────────────────────────────────────────────────┘     │
│                                                                             │
│    React aktualisiert die Tabelle mit loadStudents()                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ 7. KONFIGURATION

### Backend: `application.properties`

```properties
# ═══════════════════════════════════════════════════════════
# DATENBANK KONFIGURATION (Sichere Version mit Umgebungsvariablen)
# ═══════════════════════════════════════════════════════════
quarkus.datasource.db-kind=postgresql
quarkus.datasource.username=${DB_USERNAME:postgres}     # Standard: postgres
quarkus.datasource.password=${DB_PASSWORD:}             # PFLICHT als Umgebungsvariable!
quarkus.datasource.jdbc.url=jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:school_db}

# Schema automatisch erstellen/aktualisieren
quarkus.hibernate-orm.database.generation=update

# ═══════════════════════════════════════════════════════════
# SERVER KONFIGURATION
# ═══════════════════════════════════════════════════════════
quarkus.http.port=${HTTP_PORT:8082}                     # Backend Port

# ═══════════════════════════════════════════════════════════
# CORS - Cross-Origin Resource Sharing
# Erlaubt Frontend (anderen Ursprung) auf Backend zuzugreifen
# ═══════════════════════════════════════════════════════════
quarkus.http.cors=true
quarkus.http.cors.origins=http://localhost:3000,http://localhost:5173
quarkus.http.cors.methods=GET,POST,PUT,DELETE,OPTIONS
quarkus.http.cors.headers=Content-Type,Authorization,Accept
```

### 🔐 Sicherheit: Umgebungsvariablen setzen

**Windows PowerShell:**
```powershell
$env:DB_PASSWORD = "dein_sicheres_passwort"
$env:DB_USERNAME = "postgres"
mvn quarkus:dev
```

**Linux/Mac:**
```bash
export DB_PASSWORD="dein_sicheres_passwort"
export DB_USERNAME="postgres"
mvn quarkus:dev
```

**Oder mit `.env` Datei:**
```bash
# Kopiere .env.example zu .env und fülle die Werte aus
cp .env.example .env
# Dann bearbeiten: nano .env
```

> ⚠️ **WICHTIG:** Die `.env` Datei ist in `.gitignore` und wird NIEMALS committed!

---

## 📊 8. ZUSAMMENFASSUNG DER METHODEN

### Backend Methoden

| Schicht | Klasse | Methode | Beschreibung |
|---------|--------|---------|--------------|
| **Resource** | StudentResource | `list()` | GET /students |
| | | `add(Student)` | POST /students |
| | | `update(id, Student)` | PUT /students/{id} |
| | | `delete(id)` | DELETE /students/{id} |
| **Service** | StudentService | `listAll()` | Alle aus DB laden |
| | | `add(Student)` | In DB speichern |
| | | `update(id, Student)` | In DB aktualisieren |
| | | `delete(id)` | Aus DB löschen |
| **Model** | Student | Getter/Setter | Datenzugriff |

### Frontend Methoden

| Datei | Funktion | Beschreibung |
|-------|----------|--------------|
| **api.ts** | `studentApi.getAll()` | HTTP GET Request |
| | `studentApi.create(student)` | HTTP POST Request |
| | `studentApi.update(id, student)` | HTTP PUT Request |
| | `studentApi.delete(id)` | HTTP DELETE Request |
| **AuthContext** | `login(user, pass)` | Benutzer anmelden |
| | `logout()` | Benutzer abmelden |
| | `isAdmin()` | Admin-Check |
| **StudentList** | `loadStudents()` | Daten laden |
| | `addNewStudent()` | Neuen Student erstellen |
| | `saveStudent()` | Student speichern (Dialog) |
| | `deleteStudent()` | Student löschen |

---

## 🚀 9. LERNPFAD FÜR ANFÄNGER

### Phase 1: Grundlagen (2-4 Wochen)
1. **Java Basics** - Klassen, Objekte, Methoden, Vererbung
2. **HTML/CSS/JavaScript** - Webseiten-Grundlagen
3. **SQL Basics** - SELECT, INSERT, UPDATE, DELETE

### Phase 2: Frameworks (4-6 Wochen)
1. **Maven** - Projektstruktur und Dependencies
2. **Quarkus/Spring** - REST API erstellen
3. **React Basics** - Komponenten, State, Props, Hooks

### Phase 3: Integration (2-4 Wochen)
1. **JPA/Hibernate** - Java ↔ Datenbank Mapping
2. **Axios/Fetch** - Frontend ↔ Backend Kommunikation
3. **TypeScript** - Typisiertes JavaScript

### Phase 4: Fortgeschritten
1. **Testing** - Unit Tests, Integration Tests
2. **Security** - JWT, OAuth
3. **Docker/Kubernetes** - Deployment

---

## 📚 10. WEITERFÜHRENDE RESSOURCEN

- **Quarkus Dokumentation**: https://quarkus.io/guides/
- **React Dokumentation**: https://react.dev/
- **PrimeReact**: https://primereact.org/
- **PostgreSQL**: https://www.postgresql.org/docs/
- **TypeScript**: https://www.typescriptlang.org/docs/

---

*Diese Dokumentation wurde für das School App Projekt erstellt - Stand: Dezember 2024*
