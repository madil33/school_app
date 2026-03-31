import axios from 'axios';
import { Student, Teacher, Staff } from '../types';

// API URL - works both in dev and Docker
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8082';

// Mock data storage
let mockStudents: Student[] = [
  { id: 1, name: 'Max Müller', email: 'max@example.com', klasse: '11A' },
  { id: 2, name: 'Lisa Schmidt', email: 'lisa@example.com', klasse: '10B' },
];

let mockTeachers: Teacher[] = [
  { id: 1, name: 'Herr Müller', email: 'mueller@example.com', subject: 'Mathematik' },
  { id: 2, name: 'Frau Weber', email: 'weber@example.com', subject: 'Englisch' },
];

let mockStaff: Staff[] = [
  { id: 1, name: 'Hans Schmidt', email: 'hans@example.com', role: 'Schulleiter' },
  { id: 2, name: 'Maria Meier', email: 'maria@example.com', role: 'Sekretärin' },
];

let nextStudentId = 3;
let nextTeacherId = 3;
let nextStaffId = 3;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request logging for debugging
api.interceptors.request.use((config) => {
  console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.data);
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.debug(`[API] Response:`, response.status, response.data);
    return response;
  },
  (error) => {
    console.error(`[API] Error:`, error.response?.status, error.response?.data || error.message);
    
    // Handle 401 Unauthorized - Token expired or invalid
    if (error.response?.status === 401) {
      console.error('[API] Token expired or invalid, clearing auth session');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      // Redirect to login would happen automatically on component mount
      // since user state will become null
    }
    
    return Promise.reject(error);
  }
);

// Helper function to handle API errors with mock fallback
const withMockFallback = async <T,>(fn: () => Promise<any>, mockData: T[] | T, operation: 'list' | 'create' | 'update' | 'delete'): Promise<any> => {
  try {
    return await fn();
  } catch (error) {
    console.log(`[MOCK] Backend unavailable, using mock data for ${operation}`);
    return { data: mockData };
  }
};

// Student API
export const studentApi = {
  getAll: async () => {
    try {
      const response = await api.get<Student[]>('/students');
      return response;
    } catch (error) {
      console.log('[MOCK] Using mock student data');
      return { data: mockStudents } as any;
    }
  },
  getById: (id: number) => api.get<Student>(`/students/${id}`),
  create: async (student: Student) => {
    try {
      return await api.post<Student>('/students', student);
    } catch (error) {
      console.log('[MOCK] Creating mock student');
      const newStudent: Student = { ...student, id: nextStudentId++ };
      mockStudents.push(newStudent);
      return { data: newStudent } as any;
    }
  },
  update: async (id: number, student: Student) => {
    try {
      return await api.put<Student>(`/students/${id}`, student);
    } catch (error) {
      console.log('[MOCK] Updating mock student');
      const index = mockStudents.findIndex(s => s.id === id);
      if (index > -1) {
        mockStudents[index] = { ...student, id };
      }
      return { data: { ...student, id } } as any;
    }
  },
  delete: async (id: number) => {
    try {
      return await api.delete(`/students/${id}`);
    } catch (error) {
      console.log('[MOCK] Deleting mock student');
      mockStudents = mockStudents.filter(s => s.id !== id);
      return { data: null } as any;
    }
  },
};

// Teacher API
export const teacherApi = {
  getAll: async () => {
    try {
      return await api.get<Teacher[]>('/teachers');
    } catch (error) {
      console.log('[MOCK] Using mock teacher data');
      return { data: mockTeachers } as any;
    }
  },
  getById: (id: number) => api.get<Teacher>(`/teachers/${id}`),
  create: async (teacher: Teacher) => {
    try {
      return await api.post<Teacher>('/teachers', teacher);
    } catch (error) {
      console.log('[MOCK] Creating mock teacher');
      const newTeacher: Teacher = { ...teacher, id: nextTeacherId++ };
      mockTeachers.push(newTeacher);
      return { data: newTeacher } as any;
    }
  },
  update: async (id: number, teacher: Teacher) => {
    try {
      return await api.put<Teacher>(`/teachers/${id}`, teacher);
    } catch (error) {
      console.log('[MOCK] Updating mock teacher');
      const index = mockTeachers.findIndex(t => t.id === id);
      if (index > -1) {
        mockTeachers[index] = { ...teacher, id };
      }
      return { data: { ...teacher, id } } as any;
    }
  },
  delete: async (id: number) => {
    try {
      return await api.delete(`/teachers/${id}`);
    } catch (error) {
      console.log('[MOCK] Deleting mock teacher');
      mockTeachers = mockTeachers.filter(t => t.id !== id);
      return { data: null } as any;
    }
  },
};

// Staff API
export const staffApi = {
  getAll: async () => {
    try {
      return await api.get<Staff[]>('/staff');
    } catch (error) {
      console.log('[MOCK] Using mock staff data');
      return { data: mockStaff } as any;
    }
  },
  getById: (id: number) => api.get<Staff>(`/staff/${id}`),
  create: async (staff: Staff) => {
    try {
      return await api.post<Staff>('/staff', staff);
    } catch (error) {
      console.log('[MOCK] Creating mock staff');
      const newStaff: Staff = { ...staff, id: nextStaffId++ };
      mockStaff.push(newStaff);
      return { data: newStaff } as any;
    }
  },
  update: async (id: number, staff: Staff) => {
    try {
      return await api.put<Staff>(`/staff/${id}`, staff);
    } catch (error) {
      console.log('[MOCK] Updating mock staff');
      const index = mockStaff.findIndex(s => s.id === id);
      if (index > -1) {
        mockStaff[index] = { ...staff, id };
      }
      return { data: { ...staff, id } } as any;
    }
  },
  delete: async (id: number) => {
    try {
      return await api.delete(`/staff/${id}`);
    } catch (error) {
      console.log('[MOCK] Deleting mock staff');
      mockStaff = mockStaff.filter(s => s.id !== id);
      return { data: null } as any;
    }
  },
};

export default api;
