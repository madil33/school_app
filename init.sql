-- Create School App Database and Tables

-- Drop tables if they exist (optional, for clean restart)
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS teacher CASCADE;
DROP TABLE IF EXISTS student CASCADE;

-- Create Student table
CREATE TABLE student (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    klasse VARCHAR(255)
);

-- Create Teacher table
CREATE TABLE teacher (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    subject VARCHAR(255)
);

-- Create Staff table
CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(255)
);

-- Insert sample data for testing
INSERT INTO student (name, email, klasse) VALUES
    ('Max Mustermann', 'max@example.com', '10A'),
    ('Anna Schmidt', 'anna@example.com', '10B'),
    ('Thomas Weber', 'thomas@example.com', '10A');

INSERT INTO teacher (name, email, subject) VALUES
    ('Frau Müller', 'mueller@example.com', 'Mathematik'),
    ('Herr Schneider', 'schneider@example.com', 'Deutsch'),
    ('Frau Kaiser', 'kaiser@example.com', 'Englisch');

INSERT INTO staff (name, email, role) VALUES
    ('Peter Hoffmann', 'hoffmann@example.com', 'Schulleiter'),
    ('Sabine Wolf', 'wolf@example.com', 'Sekretärin'),
    ('Klaus Meyer', 'meyer@example.com', 'Hausmeister');

-- Verify data
SELECT 'Students' AS Table_Name, COUNT(*) AS Row_Count FROM student
UNION ALL
SELECT 'Teachers', COUNT(*) FROM teacher
UNION ALL
SELECT 'Staff', COUNT(*) FROM staff;
