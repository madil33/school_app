package org.schoolapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Column;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Student-Entity erbt von User.
 * Repräsentiert die 'student' Tabelle in der Datenbank (Joined Table Inheritance).
 */
@Entity
@Table(name = "student")
@PrimaryKeyJoinColumn(name = "user_id")
public class Student extends User {
    
    @NotBlank(message = "Klasse darf nicht leer sein")
    @Size(max = 20, message = "Klasse darf maximal 20 Zeichen lang sein")
    @Column(name = "klasse", nullable = false, length = 20)
    private String klasse;
    
    @Column(name = "matrikelnummer", length = 20, unique = true)
    private String matrikelnummer;

    // ═══════════════════════════════════════════════════════════
    // KONSTRUKTOREN
    // ═══════════════════════════════════════════════════════════
    
    /** Standard-Konstruktor (von JPA benötigt) */
    public Student() {
        super();
    }
    
    /** Konstruktor mit Basis-Feldern */
    public Student(String name, String email, String klasse) {
        super(name, email);
        this.klasse = klasse;
    }
    
    /** Vollständiger Konstruktor */
    public Student(String name, String email, String klasse, String matrikelnummer) {
        super(name, email);
        this.klasse = klasse;
        this.matrikelnummer = matrikelnummer;
    }

    // ═══════════════════════════════════════════════════════════
    // GETTERS & SETTERS
    // ═══════════════════════════════════════════════════════════
    
    public String getKlasse() {
        return klasse;
    }

    public void setKlasse(String klasse) {
        this.klasse = klasse;
    }

    public String getMatrikelnummer() {
        return matrikelnummer;
    }

    public void setMatrikelnummer(String matrikelnummer) {
        this.matrikelnummer = matrikelnummer;
    }

    @Override
    public String toString() {
        return "Student{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", email='" + getEmail() + '\'' +
                ", klasse='" + klasse + '\'' +
                ", matrikelnummer='" + matrikelnummer + '\'' +
                '}';
    }
}
