package org.schoolapp.resource;

import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import org.schoolapp.dto.TeacherDTO;
import org.schoolapp.mapper.EntityMapper;
import org.schoolapp.model.Teacher;
import org.schoolapp.service.TeacherService;

/**
 * REST Resource für Teacher-Operationen.
 * OIDC/Keycloak protected - Alle Operationen benötigen Authentifizierung
 * Verwendet DTOs statt Entities für API-Entkopplung.
 */
@Path("/teachers")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class TeacherResource {
    
    @Inject
    TeacherService teacherService;
    
    @Inject
    EntityMapper mapper;

    @GET
    @RolesAllowed({"user", "admin"})
    public List<TeacherDTO> list() {
        return mapper.toTeacherDTOList(teacherService.listAll());
    }
    
    @GET
    @Path("/{id}")
    @RolesAllowed({"user", "admin"})
    public TeacherDTO getById(@PathParam("id") Long id) {
        Teacher entity = teacherService.findById(id);
        if (entity == null) throw new NotFoundException("Lehrer nicht gefunden: " + id);
        return mapper.toDTO(entity);
    }

    @POST
    @RolesAllowed("admin")
    public Response add(@Valid TeacherDTO dto) {
        Teacher entity = mapper.toEntity(dto);
        Teacher saved = teacherService.add(entity);
        return Response.status(Response.Status.CREATED)
                       .entity(mapper.toDTO(saved))
                       .build();
    }

    @PUT
    @Path("/{id}")
    @RolesAllowed("admin")
    public TeacherDTO update(@PathParam("id") Long id, @Valid TeacherDTO dto) {
        Teacher entity = teacherService.findById(id);
        if (entity == null) throw new NotFoundException("Lehrer nicht gefunden: " + id);
        
        mapper.updateEntity(entity, dto);
        Teacher updated = teacherService.update(id, entity);
        return mapper.toDTO(updated);
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("admin")
    public Response delete(@PathParam("id") Long id) {
        boolean deleted = teacherService.delete(id);
        if (!deleted) throw new NotFoundException("Lehrer nicht gefunden: " + id);
        return Response.noContent().build();
    }
}
