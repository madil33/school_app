package org.schoolapp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Data Transfer Object für Student.
 * 
 * Warum DTOs?
 * - Entkoppelt API-Struktur von Datenbank-Entity
 * - Ermöglicht unterschiedliche Felder für Request/Response
 * - Verhindert das Exponieren interner Entity-Details
 * - Ermöglicht Versionierung der API ohne Entity-Änderung
 */
public class StudentDTO {
    
    private Long id;
    
    @NotBlank(message = "Name darf nicht leer sein")
    @Size(min = 2, max = 100, message = "Name muss zwischen 2 und 100 Zeichen lang sein")
    private String name;
    
    @NotBlank(message = "E-Mail darf nicht leer sein")
    @Email(message = "Ungültiges E-Mail Format")
    private String email;
    
    @NotBlank(message = "Klasse darf nicht leer sein")
    @Size(max = 20, message = "Klasse darf maximal 20 Zeichen lang sein")
    private String klasse;
    
    private String matrikelnummer;

    // ═══════════════════════════════════════════════════════════
    // KONSTRUKTOREN
    // ═══════════════════════════════════════════════════════════
    
    public StudentDTO() {}
    
    public StudentDTO(Long id, String name, String email, String klasse) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.klasse = klasse;
    }
    
    public StudentDTO(Long id, String name, String email, String klasse, String matrikelnummer) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.klasse = klasse;
        this.matrikelnummer = matrikelnummer;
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
    
    public String getKlasse() { return klasse; }
    public void setKlasse(String klasse) { this.klasse = klasse; }
    
    public String getMatrikelnummer() { return matrikelnummer; }
    public void setMatrikelnummer(String matrikelnummer) { this.matrikelnummer = matrikelnummer; }
}
