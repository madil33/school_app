package org.schoolapp.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.enterprise.context.ApplicationScoped;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;

/**
 * JWT Token Service für Authentifizierung
 */
@ApplicationScoped
public class JwtTokenService {
    
    // Secret Key für Token Signing (mindestens 256 Bits für HS256)
    private static final String SECRET_KEY = "your-256-bit-secret-key-change-this-in-production-environment!";
    private static final long TOKEN_EXPIRATION_MS = 86400000; // 24 Stunden
    
    private final SecretKey key = Keys.hmacShaKeyFor(SECRET_KEY.getBytes());

    /**
     * Generiert einen JWT Token für einen Benutzer
     */
    public String generateToken(String username, String role) {
        Instant now = Instant.now();
        Instant expiryTime = now.plusMillis(TOKEN_EXPIRATION_MS);

        return Jwts.builder()
                .subject(username)
                .claim("role", role)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiryTime))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Validiert einen JWT Token und gibt die Claims zurück
     */
    public Claims validateToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid token: " + e.getMessage());
        }
    }

    /**
     * Extrahiert den Benutzernamen aus dem Token
     */
    public String getUsernameFromToken(String token) {
        return validateToken(token).getSubject();
    }

    /**
     * Extrahiert die Role aus dem Token
     */
    public String getRoleFromToken(String token) {
        return (String) validateToken(token).get("role");
    }

    /**
     * Prüft, ob der Token noch gültig ist
     */
    public boolean isTokenValid(String token) {
        try {
            validateToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
