package org.schoolapp.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import java.util.List;
import org.schoolapp.model.Teacher;

@ApplicationScoped
public class TeacherService {
    @Inject
    EntityManager em;

    public List<Teacher> listAll() {
        return em.createQuery("from Teacher", Teacher.class).getResultList();
    }
    
    /**
     * Findet einen Lehrer anhand der ID.
     */
    public Teacher findById(Long id) {
        return em.find(Teacher.class, id);
    }

    @Transactional
    public Teacher add(Teacher teacher) {
        em.persist(teacher);
        return teacher;
    }

    @Transactional
    public Teacher update(Long id, Teacher teacher) {
        Teacher entity = em.find(Teacher.class, id);
        if (entity == null) return null;
        entity.setName(teacher.getName());
        entity.setEmail(teacher.getEmail());
        entity.setSubject(teacher.getSubject());
        return entity;
    }

    @Transactional
    public boolean delete(Long id) {
        Teacher entity = em.find(Teacher.class, id);
        if (entity == null) return false;
        em.remove(entity);
        return true;
    }
}
