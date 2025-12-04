# School App

A Quarkus REST API application with PostgreSQL for CRUD operations on students, teachers, and staff members.

## Features
- Full REST API for Students, Teachers, and Staff
- CRUD operations (Create, Read, Update, Delete)
- PostgreSQL database storage
- Hibernate ORM integration
- JSON request/response format

## Prerequisites
- Java 21 LTS
- Maven 3.9+
- PostgreSQL 12+

## Setup

### 1. Database Configuration
Edit `src/main/resources/application.properties`:
```properties
quarkus.datasource.username=postgres
quarkus.datasource.password=madil3
quarkus.datasource.jdbc.url=jdbc:postgresql://localhost:5432/school_db
```

### 2. Initialize Database
Connect to PostgreSQL and run the initialization script:
```bash
psql -U postgres -d school_db -f init.sql
```

Or manually execute SQL commands from `init.sql` in psql.

### 3. Build the Project
```bash
mvn clean install
```

### 4. Run in Development Mode
```bash
mvn quarkus:dev
```

The application will start on `http://localhost:8080`

## API Endpoints

### Students
- `GET /students` - List all students
- `POST /students` - Create a new student
- `PUT /students/{id}` - Update a student
- `DELETE /students/{id}` - Delete a student

### Teachers
- `GET /teachers` - List all teachers
- `POST /teachers` - Create a new teacher
- `PUT /teachers/{id}` - Update a teacher
- `DELETE /teachers/{id}` - Delete a teacher

### Staff
- `GET /staff` - List all staff members
- `POST /staff` - Create a new staff member
- `PUT /staff/{id}` - Update a staff member
- `DELETE /staff/{id}` - Delete a staff member

## Example Requests

### Get all students
```bash
curl http://localhost:8080/students
```

### Add a new student
```bash
curl -X POST http://localhost:8080/students \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","klasse":"11A"}'
```

### Update a student
```bash
curl -X PUT http://localhost:8080/students/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"John Smith","email":"john.smith@example.com","klasse":"11B"}'
```

### Delete a student
```bash
curl -X DELETE http://localhost:8080/students/1
```

## Project Structure
```
school_app/
├── src/main/java/org/schoolapp/
│   ├── model/          # JPA entities (Student, Teacher, Staff)
│   ├── resource/       # REST endpoints
│   ├── service/        # Business logic layer
│   └── bean/           # Optional: CDI beans for future JSF UI
├── src/main/resources/
│   ├── application.properties  # Database and app config
│   └── META-INF/resources/     # Static assets
├── frontend/           # Simple HTML/JS frontend (optional)
├── init.sql            # Database initialization script
├── pom.xml             # Maven configuration
└── README.md           # This file
```

## Technologies Used
- **Quarkus** 3.8.2 - Supersonic Subatomic Java
- **Hibernate ORM** - Object-Relational Mapping
- **PostgreSQL** - Relational Database
- **RESTEasy** - REST framework
- **Maven** - Build tool

## Development Notes
- Hibernate is configured to auto-update the database schema on startup
- All API responses are in JSON format
- Services handle business logic, Resources handle HTTP concerns
- Models use JPA annotations for database mapping

## Future Enhancements
- Add authentication/authorization
- Implement PrimeFaces UI for web interface
- Add input validation and error handling
- Create API documentation with OpenAPI/Swagger
- Add unit and integration tests
- Implement caching for performance
