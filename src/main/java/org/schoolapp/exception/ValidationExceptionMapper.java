package org.schoolapp.exception;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

/**
 * Exception Mapper für Bean Validation Fehler.
 * 
 * Konvertiert ConstraintViolationException in benutzerfreundliche
 * JSON-Fehlermeldungen mit HTTP 400 Bad Request.
 */
@Provider
public class ValidationExceptionMapper implements ExceptionMapper<ConstraintViolationException> {

    @Override
    public Response toResponse(ConstraintViolationException exception) {
        Set<ConstraintViolation<?>> violations = exception.getConstraintViolations();
        
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("error", "Validierungsfehler");
        errorResponse.put("status", 400);
        
        Map<String, String> fieldErrors = new HashMap<>();
        for (ConstraintViolation<?> violation : violations) {
            String field = extractFieldName(violation.getPropertyPath().toString());
            String message = violation.getMessage();
            fieldErrors.put(field, message);
        }
        errorResponse.put("details", fieldErrors);
        
        return Response.status(Response.Status.BAD_REQUEST)
                       .entity(errorResponse)
                       .build();
    }
    
    /**
     * Extrahiert den Feldnamen aus dem PropertyPath.
     * z.B. "add.arg0.name" → "name"
     */
    private String extractFieldName(String propertyPath) {
        String[] parts = propertyPath.split("\\.");
        return parts.length > 0 ? parts[parts.length - 1] : propertyPath;
    }
}
