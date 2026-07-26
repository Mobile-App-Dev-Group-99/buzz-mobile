import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AUTH_BASE = Platform.select({
  android: 'https://auth-service-bpwr.onrender.com',
  ios: 'https://auth-service-bpwr.onrender.com',
  default: 'http://localhost:8081',
});

const ATTENDANCE_BASE = Platform.select({
  android: 'https://attendance-service-40dn.onrender.com',
  ios: 'https://attendance-service-40dn.onrender.com',
  default: 'http://localhost:8082',
});

const SAFETY_BASE = Platform.select({
  android: 'https://safety-service-djmq.onrender.com',
  ios: 'https://safety-service-djmq.onrender.com',
  default: 'http://localhost:8083',
});

let _globalLogoutCallback: (() => void) | null = null;

export function registerLogoutHandler(handler: () => void) {
  _globalLogoutCallback = handler;
}

export function unregisterLogoutHandler() {
  _globalLogoutCallback = null;
}

function makeClient(baseURL: string) {
  const client = axios.create({ baseURL, timeout: 60000 });

  client.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('jwt_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        try {
          await SecureStore.deleteItemAsync('jwt_token');
          await SecureStore.deleteItemAsync('user_role');
          await SecureStore.deleteItemAsync('user_id');
          await SecureStore.deleteItemAsync('user_school_id');
          await SecureStore.deleteItemAsync('user_email');
          await SecureStore.deleteItemAsync('user_username');
          await SecureStore.deleteItemAsync('parent_id');
        } catch (_) {}
        _globalLogoutCallback?.();
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const authApi = makeClient(AUTH_BASE);
export const attendanceApi = makeClient(ATTENDANCE_BASE);
export const safetyApi = makeClient(SAFETY_BASE);

export const biometricApi = {
  verify: (slotId: number) => attendanceApi.post('/api/biometric/verify', { slotId }),
  register: (studentId: number, template: string, slotId?: number) =>
    attendanceApi.post('/api/biometric/register', { studentId, template, slotId }),
};

export const adminApi = {
  getStudents: (page = 0, size = 50) => attendanceApi.get(`/api/admin/students?page=${page}&size=${size}`),
  createStudent: (data: any) => attendanceApi.post('/api/admin/student', data),
  updateStudent: (id: number, data: any) => attendanceApi.put(`/api/admin/student/${id}`, data),
  deleteStudent: (id: number) => attendanceApi.delete(`/api/admin/student/${id}`),
  getTeachers: (page = 0, size = 50) => attendanceApi.get(`/api/admin/teachers?page=${page}&size=${size}`),
  getParents: (page = 0, size = 50) => attendanceApi.get(`/api/admin/parents?page=${page}&size=${size}`),
  updateParent: (id: number, data: any) => attendanceApi.put(`/api/admin/parent/${id}`, data),
  deleteParent: (id: number) => attendanceApi.delete(`/api/admin/parent/${id}`),
};
