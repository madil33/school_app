package org.schoolapp.resource;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import org.schoolapp.model.Student;
import org.schoolapp.service.StudentService;

@Path("/students")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StudentResource {
    @Inject
    StudentService studentService;

    @GET
    public List<Student> list() {
        return studentService.listAll();
    }

    @POST
    public Student add(Student student) {
        return studentService.add(student);
    }

    @PUT
    @Path("/{id}")
    public Student update(@PathParam("id") Long id, Student student) {
        Student entity = studentService.update(id, student);
        if (entity == null) throw new NotFoundException();
        return entity;
    }

    @DELETE
    @Path("/{id}")
    public void delete(@PathParam("id") Long id) {
        boolean deleted = studentService.delete(id);
        if (!deleted) throw new NotFoundException();
    }
}
