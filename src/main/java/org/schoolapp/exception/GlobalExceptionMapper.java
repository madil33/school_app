package org.schoolapp.exception;

import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.util.HashMap;
import java.util.Map;

/**
 * Global Exception Handler für alle unerwarteten Fehler.
 * 
 * Handhabt Database-Fehler, Validation-Fehler, und andere Exceptions
 * und gibt benutzerfreundliche Fehlermeldungen zurück.
 */
@Provider
public class GlobalExceptionMapper implements ExceptionMapper<Exception> {

    @Override
    public Response toResponse(Exception exception) {
        Map<String, Object> errorResponse = new HashMap<>();
        
        String message = exception.getMessage() != null ? exception.getMessage() : exception.toString();
        
        // Unique Constraint Fehler
        if (message.contains("unique") || message.contains("UNIQUE")) {
            errorResponse.put("error", "Eindeutigkeitsverletzung");
            errorResponse.put("message", "Diese Email-Adresse wird bereits von einem anderen Student verwendet!");
            errorResponse.put("status", 409);
            return Response.status(409).entity(errorResponse).build();
        }
        
        // Validation Fehler
        if (message.contains("Validierung") || message.contains("validation")) {
            errorResponse.put("error", "Validierungsfehler");
            errorResponse.put("message", message);
            errorResponse.put("status", 400);
            return Response.status(400).entity(errorResponse).build();
        }
        
        // Nicht gefunden
        if (message.contains("nicht gefunden") || message.contains("not found")) {
            errorResponse.put("error", "Ressource nicht gefunden");
            errorResponse.put("message", message);
            errorResponse.put("status", 404);
            return Response.status(404).entity(errorResponse).build();
        }
        
        // Generischer Fehler
        errorResponse.put("error", "Server-Fehler");
        errorResponse.put("message", "Ein unerwarteter Fehler ist aufgetreten: " + message);
        errorResponse.put("status", 500);
        
        exception.printStackTrace();
        return Response.status(500).entity(errorResponse).build();
    }
}
