package org.schoolapp.mapper;

import org.schoolapp.dto.StudentDTO;
import org.schoolapp.dto.TeacherDTO;
import org.schoolapp.dto.StaffDTO;
import org.schoolapp.model.Student;
import org.schoolapp.model.Teacher;
import org.schoolapp.model.Staff;

import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Mapper-Klasse für die Konvertierung zwischen Entities und DTOs.
 * 
 * Warum Mapper?
 * - Zentralisiert die Konvertierungslogik
 * - Ermöglicht einfache Änderungen an der Mapping-Logik
 * - Hält Services und Resources sauber
 * 
 * Alternativen in größeren Projekten:
 * - MapStruct (Code-Generierung, sehr performant)
 * - ModelMapper (Reflection-basiert, flexibel)
 */
@ApplicationScoped
public class EntityMapper {
    
    // ═══════════════════════════════════════════════════════════
    // STUDENT MAPPING
    // ═══════════════════════════════════════════════════════════
    
    /** Entity → DTO */
    public StudentDTO toDTO(Student entity) {
        if (entity == null) return null;
        return new StudentDTO(
            entity.getId(),
            entity.getName(),
            entity.getEmail(),
            entity.getKlasse(),
            entity.getMatrikelnummer()
        );
    }
    
    /** DTO → Entity (für neue Entities) */
    public Student toEntity(StudentDTO dto) {
        if (dto == null) return null;
        Student entity = new Student();
        // ID NICHT setzen für neue Entities - wird von DB generiert!
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setKlasse(dto.getKlasse());
        entity.setMatrikelnummer(dto.getMatrikelnummer());
        return entity;
    }
    
    /** DTO → bestehende Entity (für Updates) */
    public void updateEntity(Student entity, StudentDTO dto) {
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setKlasse(dto.getKlasse());
        entity.setMatrikelnummer(dto.getMatrikelnummer());
    }
    
    /** Liste von Entities → Liste von DTOs */
    public List<StudentDTO> toStudentDTOList(List<Student> entities) {
        return entities.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }
    
    // ═══════════════════════════════════════════════════════════
    // TEACHER MAPPING
    // ═══════════════════════════════════════════════════════════
    
    public TeacherDTO toDTO(Teacher entity) {
        if (entity == null) return null;
        return new TeacherDTO(
            entity.getId(),
            entity.getName(),
            entity.getEmail(),
            entity.getSubject()
        );
    }
    
    public Teacher toEntity(TeacherDTO dto) {
        if (dto == null) return null;
        Teacher entity = new Teacher();
        // ID NICHT setzen für neue Entities - wird von DB generiert!
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setSubject(dto.getSubject());
        return entity;
    }
    
    public void updateEntity(Teacher entity, TeacherDTO dto) {
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setSubject(dto.getSubject());
    }
    
    public List<TeacherDTO> toTeacherDTOList(List<Teacher> entities) {
        return entities.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }
    
    // ═══════════════════════════════════════════════════════════
    // STAFF MAPPING
    // ═══════════════════════════════════════════════════════════
    
    public StaffDTO toDTO(Staff entity) {
        if (entity == null) return null;
        return new StaffDTO(
            entity.getId(),
            entity.getName(),
            entity.getEmail(),
            entity.getRole()
        );
    }
    
    public Staff toEntity(StaffDTO dto) {
        if (dto == null) return null;
        Staff entity = new Staff();
        // ID NICHT setzen für neue Entities - wird von DB generiert!
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setRole(dto.getRole());
        return entity;
    }
    
    public void updateEntity(Staff entity, StaffDTO dto) {
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setRole(dto.getRole());
    }
    
    public List<StaffDTO> toStaffDTOList(List<Staff> entities) {
        return entities.stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }
}
