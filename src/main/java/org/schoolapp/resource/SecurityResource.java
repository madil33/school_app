package org.schoolapp.resource;

import io.quarkus.oidc.IdToken;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.jwt.JsonWebToken;

/**
 * Security Resource für Keycloak OIDC basierte Authentifizierung
 * 
 * Endpoints für:
 * - Benutzer-Informationen
 * - Token-Daten
 * - Rollen-basierte Zugriffskontrolle
 */
@Path("/security")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Authenticated
public class SecurityResource {
    
    @Inject
    SecurityIdentity securityIdentity;
    
    @Inject
    JsonWebToken jwt;
    
    @Inject
    @IdToken
    JsonWebToken idToken;

    /**
     * GET /security/user - Aktuelle Benutzer-Informationen
     * Erfordert: Gültiger Keycloak Token
     */
    @GET
    @Path("/user")
    public Response getCurrentUser() {
        UserInfo userInfo = new UserInfo(
            securityIdentity.getPrincipal().getName(),
            securityIdentity.getRoles(),
            jwt.getSubject(),
            jwt.getExpirationTime()
        );
        return Response.ok(userInfo).build();
    }

    /**
     * GET /security/admin - Admin-Panel (nur für Admin-Rolle)
     * Erfordert: ADMIN Rolle
     */
    @GET
    @Path("/admin")
    @RolesAllowed("admin")
    public Response adminPanel() {
        AdminInfo adminInfo = new AdminInfo(
            securityIdentity.getPrincipal().getName(),
            "Admin Panel Zugriff gewährt",
            System.currentTimeMillis()
        );
        return Response.ok(adminInfo).build();
    }

    /**
     * GET /security/verify-token - Token-Verifikation
     * Erfordert: Gültiger Token
     */
    @GET
    @Path("/verify-token")
    public Response verifyToken() {
        TokenInfo tokenInfo = new TokenInfo(
            jwt.getSubject(),
            jwt.getIssuer(),
            jwt.getExpirationTime(),
            jwt.getIssuedAtTime(),
            securityIdentity.getRoles().stream().toList()
        );
        return Response.ok(tokenInfo).build();
    }

    /**
     * POST /security/logout - Logout (wird vom Frontend aufgerufen)
     * Der eigentliche Logout geschieht im Frontend mit OIDC Logout
     */
    @POST
    @Path("/logout")
    public Response logout() {
        return Response.ok("{\"message\": \"Logout erfolgreich, bitte Frontend Session löschen\"}").build();
    }

    // ==================== DTOs ====================

    public static class UserInfo {
        public String username;
        public java.util.Set<String> roles;
        public String subject;
        public long expirationTime;

        public UserInfo(String username, java.util.Set<String> roles, String subject, long expirationTime) {
            this.username = username;
            this.roles = roles;
            this.subject = subject;
            this.expirationTime = expirationTime;
        }
    }

    public static class AdminInfo {
        public String admin;
        public String message;
        public long timestamp;

        public AdminInfo(String admin, String message, long timestamp) {
            this.admin = admin;
            this.message = message;
            this.timestamp = timestamp;
        }
    }

    public static class TokenInfo {
        public String subject;
        public String issuer;
        public long expirationTime;
        public long issuedAtTime;
        public java.util.List<String> roles;

        public TokenInfo(String subject, String issuer, long expirationTime, long issuedAtTime, java.util.List<String> roles) {
            this.subject = subject;
            this.issuer = issuer;
            this.expirationTime = expirationTime;
            this.issuedAtTime = issuedAtTime;
            this.roles = roles;
        }
    }
}
