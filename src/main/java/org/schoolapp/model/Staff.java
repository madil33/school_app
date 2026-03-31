package org.schoolapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Column;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Objects;

/**
 * Entity-Klasse für Personal/Mitarbeiter.
 * Repräsentiert die 'staff' Tabelle in der Datenbank.
 */
@Entity
@Table(name = "staff")
public class Staff {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Name darf nicht leer sein")
    @Size(min = 2, max = 100, message = "Name muss zwischen 2 und 100 Zeichen lang sein")
    @Column(name = "name", nullable = false, length = 100)
    private String name;
    
    @NotBlank(message = "E-Mail darf nicht leer sein")
    @Email(message = "Ungültiges E-Mail Format")
    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;
    
    @NotBlank(message = "Rolle darf nicht leer sein")
    @Size(max = 50, message = "Rolle darf maximal 50 Zeichen lang sein")
    @Column(name = "role", nullable = false, length = 50)
    private String role;

    // ═══════════════════════════════════════════════════════════
    // KONSTRUKTOREN
    // ═══════════════════════════════════════════════════════════
    
    /** Standard-Konstruktor (von JPA benötigt) */
    public Staff() {}
    
    /** Konstruktor mit allen Feldern (ohne ID) */
    public Staff(String name, String email, String role) {
        this.name = name;
        this.email = email;
        this.role = role;
    }

    // ═══════════════════════════════════════════════════════════
    // GETTERS & SETTERS
    // ═══════════════════════════════════════════════════════════
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    // ═══════════════════════════════════════════════════════════
    // equals & hashCode (wichtig für Collections/Sets)
    // ═══════════════════════════════════════════════════════════
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Staff staff = (Staff) o;
        return id != null && Objects.equals(id, staff.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return "Staff{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", email='" + email + '\'' +
                ", role='" + role + '\'' +
                '}';
    }
}
