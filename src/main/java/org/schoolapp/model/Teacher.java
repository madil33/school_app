package org.schoolapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Column;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Teacher-Entity erbt von User.
 * Repräsentiert die 'teacher' Tabelle in der Datenbank (Joined Table Inheritance).
 */
@Entity
@Table(name = "teacher")
@PrimaryKeyJoinColumn(name = "user_id")
public class Teacher extends User {
    
    @NotBlank(message = "Fach darf nicht leer sein")
    @Size(max = 50, message = "Fach darf maximal 50 Zeichen lang sein")
    @Column(name = "subject", nullable = false, length = 50)
    private String subject;

    // ═══════════════════════════════════════════════════════════
    // KONSTRUKTOREN
    // ═══════════════════════════════════════════════════════════
    
    /** Standard-Konstruktor (von JPA benötigt) */
    public Teacher() {
        super();
    }
    
    /** Konstruktor mit Basis-Feldern */
    public Teacher(String name, String email, String subject) {
        super(name, email);
        this.subject = subject;
    }

    // ═══════════════════════════════════════════════════════════
    // GETTERS & SETTERS
    // ═══════════════════════════════════════════════════════════
    
    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    @Override
    public String toString() {
        return "Teacher{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", email='" + getEmail() + '\'' +
                ", subject='" + subject + '\'' +
                '}';
    }
}
