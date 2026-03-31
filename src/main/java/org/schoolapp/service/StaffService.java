package org.schoolapp.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import java.util.List;
import org.schoolapp.model.Staff;

@ApplicationScoped
public class StaffService {
    @Inject
    EntityManager em;

    public List<Staff> listAll() {
        return em.createQuery("from Staff", Staff.class).getResultList();
    }
    
    /**
     * Findet Personal anhand der ID.
     */
    public Staff findById(Long id) {
        return em.find(Staff.class, id);
    }

    @Transactional
    public Staff add(Staff staff) {
        em.persist(staff);
        return staff;
    }

    @Transactional
    public Staff update(Long id, Staff staff) {
        Staff entity = em.find(Staff.class, id);
        if (entity == null) return null;
        entity.setName(staff.getName());
        entity.setEmail(staff.getEmail());
        entity.setRole(staff.getRole());
        return entity;
    }

    @Transactional
    public boolean delete(Long id) {
        Staff entity = em.find(Staff.class, id);
        if (entity == null) return false;
        em.remove(entity);
        return true;
    }
}
