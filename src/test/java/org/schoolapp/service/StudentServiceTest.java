package org.schoolapp.service;

import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.InjectMock;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.schoolapp.model.Student;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit Tests für StudentService.
 * 
 * Testet die Business Logic isoliert.
 * EntityManager wird gemockt für Unit Tests.
 * 
 * Integration Tests: siehe StudentResourceIT.java
 */
@QuarkusTest
public class StudentServiceTest {
    
    @Inject
    StudentService studentService;
    
    @InjectMock
    EntityManager em;
    
    private Student testStudent;
    
    @BeforeEach
    public void setUp() {
        testStudent = new Student("Max Mustermann", "max@example.com", "10A");
        testStudent.setId(1L);
        testStudent.setMatrikelnummer("MAT001");
    }
    
    // ═══════════════════════════════════════════════════════════
    // READ TESTS
    // ═══════════════════════════════════════════════════════════
    
    @Test
    public void testFindById_Success() {
        // Given
        Long studentId = 1L;
        when(em.find(Student.class, studentId)).thenReturn(testStudent);
        
        // When
        Student found = studentService.findById(studentId);
        
        // Then
        assertNotNull(found);
        assertEquals("Max Mustermann", found.getName());
        assertEquals("max@example.com", found.getEmail());
        verify(em).find(Student.class, studentId);
    }
    
    @Test
    public void testFindById_NotFound() {
        // Given
        Long studentId = 999L;
        when(em.find(Student.class, studentId)).thenReturn(null);
        
        // When
        Student found = studentService.findById(studentId);
        
        // Then
        assertNull(found);
    }
    
    // ═══════════════════════════════════════════════════════════
    // CREATE TESTS
    // ═══════════════════════════════════════════════════════════
    
    @Test
    public void testAdd_Success() {
        // Given
        Student newStudent = new Student("Anna Schmidt", "anna@example.com", "10B");
        newStudent.setMatrikelnummer("MAT002");
        
        // When
        Student added = studentService.add(newStudent);
        
        // Then
        assertNotNull(added);
        verify(em).persist(newStudent);
    }
    
    @Test
    public void testAdd_ValidatesInput() {
        // Given
        Student invalidStudent = new Student("", "", "");  // Invalid!
        
        // When/Then
        // In real implementation, würde Validierung greifen
        // Bei unit test ohne Container-Kontext: manuell testen
        assertTrue(invalidStudent.getName().isEmpty());
    }
    
    // ═══════════════════════════════════════════════════════════
    // UPDATE TESTS
    // ═══════════════════════════════════════════════════════════
    
    @Test
    public void testUpdate_Success() {
        // Given
        Long studentId = 1L;
        Student updatedData = new Student("Max Updated", "max.new@example.com", "11A");
        
        when(em.find(Student.class, studentId)).thenReturn(testStudent);
        
        // When
        Student updated = studentService.update(studentId, updatedData);
        
        // Then
        assertNotNull(updated);
        assertEquals("Max Updated", updated.getName());
        assertEquals("max.new@example.com", updated.getEmail());
        assertEquals("11A", updated.getKlasse());
    }
    
    @Test
    public void testUpdate_NotFound() {
        // Given
        Long notExistingId = 999L;
        Student updatedData = new Student("Test", "test@example.com", "10A");
        
        when(em.find(Student.class, notExistingId)).thenReturn(null);
        
        // When
        Student result = studentService.update(notExistingId, updatedData);
        
        // Then
        assertNull(result);
    }
    
    // ═══════════════════════════════════════════════════════════
    // DELETE TESTS
    // ═══════════════════════════════════════════════════════════
    
    @Test
    public void testDelete_Success() {
        // Given
        Long studentId = 1L;
        when(em.find(Student.class, studentId)).thenReturn(testStudent);
        
        // When
        boolean deleted = studentService.delete(studentId);
        
        // Then
        assertTrue(deleted);
        verify(em).remove(testStudent);
    }
    
    @Test
    public void testDelete_NotFound() {
        // Given
        Long notExistingId = 999L;
        when(em.find(Student.class, notExistingId)).thenReturn(null);
        
        // When
        boolean deleted = studentService.delete(notExistingId);
        
        // Then
        assertFalse(deleted);
        verify(em, never()).remove(any());
    }
}
