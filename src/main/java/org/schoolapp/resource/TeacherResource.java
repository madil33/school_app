package org.schoolapp.resource;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import org.schoolapp.model.Teacher;
import org.schoolapp.service.TeacherService;

@Path("/teachers")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class TeacherResource {
    @Inject
    TeacherService teacherService;

    @GET
    public List<Teacher> list() {
        return teacherService.listAll();
    }

    @POST
    public Teacher add(Teacher teacher) {
        return teacherService.add(teacher);
    }

    @PUT
    @Path("/{id}")
    public Teacher update(@PathParam("id") Long id, Teacher teacher) {
        Teacher entity = teacherService.update(id, teacher);
        if (entity == null) throw new NotFoundException();
        return entity;
    }

    @DELETE
    @Path("/{id}")
    public void delete(@PathParam("id") Long id) {
        boolean deleted = teacherService.delete(id);
        if (!deleted) throw new NotFoundException();
    }
}
