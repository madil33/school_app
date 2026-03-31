package org.schoolapp.service;

import jakarta.enterprise.context.ApplicationScoped;
import java.util.HashMap;
import java.util.Map;

/**
 * Mock Authentication Service
 * In Production: Replace mit echtem Datenbank-Lookup & Passwort-Hashing
 */
@ApplicationScoped
public class AuthService {
    
    // Mock Users (in production: use database + bcrypt)
    private static final Map<String, String> USERS = new HashMap<>();
    private static final Map<String, String> USER_ROLES = new HashMap<>();
    
    static {
        // Test credentials
        USERS.put("admin", "admin123");
        USERS.put("user", "user123");
        
        USER_ROLES.put("admin", "ADMIN");
        USER_ROLES.put("user", "USER");
    }

    /**
     * Authentifiziere Benutzer mit Username & Password
     */
    public boolean authenticate(String username, String password) {
        return USERS.containsKey(username) && USERS.get(username).equals(password);
    }

    /**
     * Hole Role des Benutzers
     */
    public String getUserRole(String username) {
        return USER_ROLES.getOrDefault(username, "USER");
    }
}
