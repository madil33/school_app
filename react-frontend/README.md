# School App - React + PrimeReact Frontend

Ein modernes React-Frontend für die School App mit PrimeReact UI-Komponenten.

## 🚀 Voraussetzungen

- **Node.js** 18+ (Download: https://nodejs.org/)
- **npm** oder **yarn**
- **Quarkus Backend** läuft auf http://localhost:8082

## 📦 Installation

1. **Node.js installieren** (falls noch nicht vorhanden):
   - Download von https://nodejs.org/
   - LTS-Version empfohlen

2. **In das Frontend-Verzeichnis wechseln:**
   ```bash
   cd react-frontend
   ```

3. **Abhängigkeiten installieren:**
   ```bash
   npm install
   ```

4. **Entwicklungsserver starten:**
   ```bash
   npm run dev
   ```

5. **Browser öffnen:**
   - http://localhost:3000

## 🔐 Anmeldedaten

| Rolle | Benutzername | Passwort |
|-------|--------------|----------|
| Admin | admin | admin123 |
| User | user | user123 |

## ✨ Features

- **PrimeReact UI**: Professionelle UI-Komponenten
- **DataTable**: Sortierung, Filterung, Pagination
- **CRUD-Operationen**: Erstellen, Lesen, Aktualisieren, Löschen
- **Rollen-System**: Admin/User mit unterschiedlichen Berechtigungen
- **Responsive Design**: Funktioniert auf allen Geräten
- **Toast-Benachrichtigungen**: Feedback bei Aktionen
- **Dialog-Formulare**: Modale Eingabeformulare

## 📁 Projektstruktur

```
react-frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── StudentList.tsx
│   │   ├── TeacherList.tsx
│   │   └── StaffList.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── services/
│   │   └── api.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── types.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🛠 Verfügbare Scripts

- `npm run dev` - Entwicklungsserver starten
- `npm run build` - Produktions-Build erstellen
- `npm run preview` - Produktions-Build vorschauen

## 🔗 API-Endpoints

Das Frontend kommuniziert mit der Quarkus REST API:

- `GET/POST /students` - Studenten
- `GET/POST /teachers` - Lehrer
- `GET/POST /staff` - Personal
- `PUT/DELETE /{entity}/{id}` - Update/Delete

## 📝 Hinweise

- Stellen Sie sicher, dass das Quarkus-Backend auf Port 8082 läuft
- CORS ist im Backend konfiguriert
- Session wird in localStorage gespeichert
