package org.schoolapp.resource;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.schoolapp.dto.LoginRequest;
import org.schoolapp.dto.LoginResponse;
import org.schoolapp.service.AuthService;
import org.schoolapp.service.JwtTokenService;

/**
 * REST Resource für Authentication (Login)
 */
@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {
    
    @Inject
    AuthService authService;
    
    @Inject
    JwtTokenService jwtTokenService;

    /**
     * Login Endpoint - gibt JWT Token zurück
     * POST /auth/login
     */
    @POST
    @Path("/login")
    public Response login(@Valid LoginRequest request) {
        // Authentifiziere Benutzer
        if (!authService.authenticate(request.getUsername(), request.getPassword())) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity("{\"error\": \"Invalid credentials\"}")
                    .build();
        }

        // Hole Role & generiere JWT Token
        String role = authService.getUserRole(request.getUsername());
        String token = jwtTokenService.generateToken(request.getUsername(), role);

        // Rückgabe: Token + Benutzer-Info
        LoginResponse response = new LoginResponse(
                token,
                request.getUsername(),
                role,
                86400 // 24 Stunden in Sekunden
        );

        return Response.ok(response).build();
    }

    /**
     * Health Check Endpoint
     * GET /auth/health
     */
    @POST
    @Path("/health")
    public Response health() {
        return Response.ok("{\"status\": \"OK\"}").build();
    }
}
