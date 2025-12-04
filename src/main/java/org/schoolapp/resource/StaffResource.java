package org.schoolapp.resource;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import org.schoolapp.model.Staff;
import org.schoolapp.service.StaffService;

@Path("/staff")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StaffResource {
    @Inject
    StaffService staffService;

    @GET
    public List<Staff> list() {
        return staffService.listAll();
    }

    @POST
    public Staff add(Staff staff) {
        return staffService.add(staff);
    }

    @PUT
    @Path("/{id}")
    public Staff update(@PathParam("id") Long id, Staff staff) {
        Staff entity = staffService.update(id, staff);
        if (entity == null) throw new NotFoundException();
        return entity;
    }

    @DELETE
    @Path("/{id}")
    public void delete(@PathParam("id") Long id) {
        boolean deleted = staffService.delete(id);
        if (!deleted) throw new NotFoundException();
    }
}
