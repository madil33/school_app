package org.schoolapp.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/**
 * Abstract User Entity - Basis-Klasse für alle Benutzer.
 * Verwendet Joined Table Inheritance Strategy.
 */
@Entity
@Table(name = "user_account")
@Inheritance(strategy = InheritanceType.JOINED)
@DiscriminatorColumn(name = "user_type")
public abstract class User {
    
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
    
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    // ═══════════════════════════════════════════════════════════
    // KONSTRUKTOREN
    // ═══════════════════════════════════════════════════════════
    
    public User() {}
    
    public User(String name, String email) {
        this.name = name;
        this.email = email;
    }

    // ═══════════════════════════════════════════════════════════
    // Getter & Setter
    // ═══════════════════════════════════════════════════════════
    
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    @Override
    public String toString() {
        return "User{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", email='" + email + '\'' +
                '}';
    }
}
