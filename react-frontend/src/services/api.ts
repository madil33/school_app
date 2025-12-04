import axios from 'axios';
import { Student, Teacher, Staff } from '../types';

const API_URL = 'http://localhost:8082';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Student API
export const studentApi = {
  getAll: () => api.get<Student[]>('/students'),
  getById: (id: number) => api.get<Student>(`/students/${id}`),
  create: (student: Student) => api.post<Student>('/students', student),
  update: (id: number, student: Student) => api.put<Student>(`/students/${id}`, student),
  delete: (id: number) => api.delete(`/students/${id}`),
};

// Teacher API
export const teacherApi = {
  getAll: () => api.get<Teacher[]>('/teachers'),
  getById: (id: number) => api.get<Teacher>(`/teachers/${id}`),
  create: (teacher: Teacher) => api.post<Teacher>('/teachers', teacher),
  update: (id: number, teacher: Teacher) => api.put<Teacher>(`/teachers/${id}`, teacher),
  delete: (id: number) => api.delete(`/teachers/${id}`),
};

// Staff API
export const staffApi = {
  getAll: () => api.get<Staff[]>('/staff'),
  getById: (id: number) => api.get<Staff>(`/staff/${id}`),
  create: (staff: Staff) => api.post<Staff>('/staff', staff),
  update: (id: number, staff: Staff) => api.put<Staff>(`/staff/${id}`, staff),
  delete: (id: number) => api.delete(`/staff/${id}`),
};

export default api;
