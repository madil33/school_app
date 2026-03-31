package org.schoolapp.resource;

import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import org.schoolapp.dto.StaffDTO;
import org.schoolapp.mapper.EntityMapper;
import org.schoolapp.model.Staff;
import org.schoolapp.service.StaffService;

/**
 * REST Resource für Staff-Operationen.
 * OIDC/Keycloak protected - Alle Operationen benötigen Authentifizierung
 * Verwendet DTOs statt Entities für API-Entkopplung.
 */
@Path("/staff")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StaffResource {
    
    @Inject
    StaffService staffService;
    
    @Inject
    EntityMapper mapper;

    @GET
    @RolesAllowed({"user", "admin"})
    public List<StaffDTO> list() {
        return mapper.toStaffDTOList(staffService.listAll());
    }
    
    @GET
    @Path("/{id}")
    @RolesAllowed({"user", "admin"})
    public StaffDTO getById(@PathParam("id") Long id) {
        Staff entity = staffService.findById(id);
        if (entity == null) throw new NotFoundException("Personal nicht gefunden: " + id);
        return mapper.toDTO(entity);
    }

    @POST
    @RolesAllowed("admin")
    public Response add(@Valid StaffDTO dto) {
        Staff entity = mapper.toEntity(dto);
        Staff saved = staffService.add(entity);
        return Response.status(Response.Status.CREATED)
                       .entity(mapper.toDTO(saved))
                       .build();
    }

    @PUT
    @Path("/{id}")
    @RolesAllowed("admin")
    public StaffDTO update(@PathParam("id") Long id, @Valid StaffDTO dto) {
        Staff entity = staffService.findById(id);
        if (entity == null) throw new NotFoundException("Personal nicht gefunden: " + id);
        
        mapper.updateEntity(entity, dto);
        Staff updated = staffService.update(id, entity);
        return mapper.toDTO(updated);
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("admin")
    public Response delete(@PathParam("id") Long id) {
        boolean deleted = staffService.delete(id);
        if (!deleted) throw new NotFoundException("Personal nicht gefunden: " + id);
        return Response.noContent().build();
    }
}
