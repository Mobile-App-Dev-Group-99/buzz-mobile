import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { setCache, getCache, clearAllCache } from './cache';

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

function cacheKey(config: AxiosRequestConfig): string {
  const method = (config.method || 'get').toUpperCase();
  return `api:${method}:${config.url}`;
}

function makeClient(baseURL: string): AxiosInstance {
  const client = axios.create({ baseURL, timeout: 180000 });

  client.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('jwt_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  client.interceptors.response.use(
    async (response) => {
      if ((response.config.method || 'get').toUpperCase() === 'GET') {
        await setCache(cacheKey(response.config), response.data);
      }
      return response;
    },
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
          await SecureStore.deleteItemAsync('student_id');
        } catch (_) {}
        await clearAllCache();
        _globalLogoutCallback?.();
      }

      const cfg = error.config;
      if (cfg && (cfg.method || 'get').toUpperCase() === 'GET') {
        const cached = await getCache(cacheKey(cfg));
        if (cached !== null) {
          return Promise.resolve({ data: cached, _fromCache: true });
        }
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

export const notificationApi = {
  getForRecipient: (role: string, recipientId: string) =>
    safetyApi.get(`/api/notification/recipient/${role}/${recipientId}`),
  getUnreadCount: (role: string, recipientId: string) =>
    safetyApi.get(`/api/notification/recipient/${role}/${recipientId}/unread-count`),
  markRead: (id: number) => safetyApi.put(`/api/notification/${id}/read`),
  markAllRead: (role: string, recipientId: string) =>
    safetyApi.put(`/api/notification/recipient/${role}/${recipientId}/read-all`),
  registerDeviceToken: (data: { role: string; recipientId: number; token: string; platform: string }) =>
    safetyApi.post('/api/notification/device-token', data),
};

export const selfService = {
  checkIn: () => attendanceApi.post('/api/attendance/self-checkin'),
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
