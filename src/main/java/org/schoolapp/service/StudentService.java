package org.schoolapp.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import java.util.List;
import org.schoolapp.model.Student;

@ApplicationScoped
public class StudentService {
    @Inject
    EntityManager em;

    public List<Student> listAll() {
        return em.createQuery("from Student", Student.class).getResultList();
    }
    
    /**
     * Findet einen Studenten anhand der ID.
     * @param id Die ID des Studenten
     * @return Der Student oder null wenn nicht gefunden
     */
    public Student findById(Long id) {
        return em.find(Student.class, id);
    }

    @Transactional
    public Student add(Student student) {
        em.persist(student);
        return student;
    }

    @Transactional
    public Student update(Long id, Student student) {
        Student entity = em.find(Student.class, id);
        if (entity == null) return null;
        entity.setName(student.getName());
        entity.setEmail(student.getEmail());
        entity.setKlasse(student.getKlasse());
        return entity;
    }

    @Transactional
    public boolean delete(Long id) {
        Student entity = em.find(Student.class, id);
        if (entity == null) return false;
        em.remove(entity);
        return true;
    }
}
