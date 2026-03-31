package org.schoolapp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Data Transfer Object für Teacher.
 * Entkoppelt API-Struktur von Datenbank-Entity.
 */
public class TeacherDTO {
    
    private Long id;
    
    @NotBlank(message = "Name darf nicht leer sein")
    @Size(min = 2, max = 100, message = "Name muss zwischen 2 und 100 Zeichen lang sein")
    private String name;
    
    @NotBlank(message = "E-Mail darf nicht leer sein")
    @Email(message = "Ungültiges E-Mail Format")
    private String email;
    
    @NotBlank(message = "Fach darf nicht leer sein")
    @Size(max = 50, message = "Fach darf maximal 50 Zeichen lang sein")
    private String subject;

    // ═══════════════════════════════════════════════════════════
    // KONSTRUKTOREN
    // ═══════════════════════════════════════════════════════════
    
    public TeacherDTO() {}
    
    public TeacherDTO(Long id, String name, String email, String subject) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.subject = subject;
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
    
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
}
