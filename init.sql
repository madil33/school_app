-- School App Database Schema mit Inheritance

-- Drop tables if they exist (optional, for clean restart)
DROP TABLE IF EXISTS student CASCADE;
DROP TABLE IF EXISTS teacher CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS user_account CASCADE;

-- ═══════════════════════════════════════════════════════════
-- BASE USER TABLE (für Inheritance)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE user_account (
    id SERIAL PRIMARY KEY,
    user_type VARCHAR(31) NOT NULL,  -- Discriminator für Inheritance
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ═══════════════════════════════════════════════════════════
-- STUDENT TABLE (erbt von USER_ACCOUNT)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE student (
    user_id BIGINT PRIMARY KEY REFERENCES user_account(id) ON DELETE CASCADE,
    klasse VARCHAR(20) NOT NULL,
    matrikelnummer VARCHAR(20) UNIQUE
);

-- ═══════════════════════════════════════════════════════════
-- TEACHER TABLE (erbt von USER_ACCOUNT)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE teacher (
    user_id BIGINT PRIMARY KEY REFERENCES user_account(id) ON DELETE CASCADE,
    subject VARCHAR(100)
);

-- Create Staff table
CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(255)
);

-- ═══════════════════════════════════════════════════════════
-- SAMPLE DATA
-- ═══════════════════════════════════════════════════════════

-- Insert Students (Beispiel-Daten)
INSERT INTO user_account (user_type, name, email, created_at) VALUES
    ('student', 'Max Mustermann', 'max@example.com', NOW()),
    ('student', 'Anna Schmidt', 'anna@example.com', NOW()),
    ('student', 'Thomas Weber', 'thomas@example.com', NOW());

INSERT INTO student (user_id, klasse, matrikelnummer) VALUES
    (1, '10A', 'MAT001'),
    (2, '10B', 'MAT002'),
    (3, '10A', 'MAT003');

-- Insert Teachers (Beispiel-Daten)
INSERT INTO user_account (user_type, name, email, created_at) VALUES
    ('teacher', 'Frau Müller', 'mueller@example.com', NOW()),
    ('teacher', 'Herr Schneider', 'schneider@example.com', NOW()),
    ('teacher', 'Frau Kaiser', 'kaiser@example.com', NOW());

INSERT INTO teacher (user_id, subject) VALUES
    (4, 'Mathematik'),
    (5, 'Deutsch'),
    (6, 'Englisch');

-- Legacy Staff Table (ohne Inheritance - optional)
INSERT INTO staff (name, email, role) VALUES
    ('Peter Hoffmann', 'hoffmann@example.com', 'Schulleiter'),
    ('Sabine Wolf', 'wolf@example.com', 'Sekretärin'),
    ('Klaus Meyer', 'meyer@example.com', 'Hausmeister');

-- Verify data
SELECT 'Users' AS Table_Name, COUNT(*) AS Row_Count FROM user_account
UNION ALL
SELECT 'Students' AS Table_Name, COUNT(*) AS Row_Count FROM student
UNION ALL
SELECT 'Teachers' AS Table_Name, COUNT(*) AS Row_Count FROM teacher
UNION ALL
SELECT 'Staff' AS Table_Name, COUNT(*) AS Row_Count FROM staff;
SELECT 'Teachers', COUNT(*) FROM teacher
UNION ALL
SELECT 'Staff', COUNT(*) FROM staff;
