package org.schoolapp.resource;

import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import org.schoolapp.dto.StudentDTO;
import org.schoolapp.mapper.EntityMapper;
import org.schoolapp.model.Student;
import org.schoolapp.service.StudentService;

/**
 * REST Resource für Student-Operationen.
 * 
 * OIDC/Keycloak protected - Alle Operationen benötigen Authentifizierung
 * Verwendet DTOs statt Entities für API-Entkopplung.
 * Validierung erfolgt über @Valid Annotation.
 */
@Path("/students")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StudentResource {
    
    @Inject
    StudentService studentService;
    
    @Inject
    EntityMapper mapper;

    /**
     * GET /students - Alle Studenten auflisten
     * Erfordert: Authentifizierung (user oder admin)
     */
    @GET
    @RolesAllowed({"user", "admin"})
    public List<StudentDTO> list() {
        return mapper.toStudentDTOList(studentService.listAll());
    }
    
    /**
     * GET /students/{id} - Einzelnen Studenten abrufen
     * Erfordert: Authentifizierung
     */
    @GET
    @Path("/{id}")
    @RolesAllowed({"user", "admin"})
    public StudentDTO getById(@PathParam("id") Long id) {
        Student entity = studentService.findById(id);
        if (entity == null) throw new NotFoundException("Student nicht gefunden: " + id);
        return mapper.toDTO(entity);
    }

    /**
     * POST /students - Neuen Studenten erstellen
     * Erfordert: ADMIN Rolle
     * @Valid aktiviert Bean Validation
     */
    @POST
    @RolesAllowed("admin")
    public Response add(@Valid StudentDTO dto) {
        Student entity = mapper.toEntity(dto);
        Student saved = studentService.add(entity);
        return Response.status(Response.Status.CREATED)
                       .entity(mapper.toDTO(saved))
                       .build();
    }

    /**
     * PUT /students/{id} - Studenten aktualisieren
     * Erfordert: ADMIN Rolle
     */
    @PUT
    @Path("/{id}")
    @RolesAllowed("admin")
    public StudentDTO update(@PathParam("id") Long id, @Valid StudentDTO dto) {
        Student entity = studentService.findById(id);
        if (entity == null) throw new NotFoundException("Student nicht gefunden: " + id);
        
        mapper.updateEntity(entity, dto);
        Student updated = studentService.update(id, entity);
        return mapper.toDTO(updated);
    }

    /**
     * DELETE /students/{id} - Studenten löschen
     * Erfordert: ADMIN Rolle
     */
    @DELETE
    @Path("/{id}")
    @RolesAllowed("admin")
    public Response delete(@PathParam("id") Long id) {
        boolean deleted = studentService.delete(id);
        if (!deleted) throw new NotFoundException("Student nicht gefunden: " + id);
        return Response.noContent().build();
    }
}
