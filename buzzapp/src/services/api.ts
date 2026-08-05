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
      const cfg = error.config as AxiosRequestConfig & { _retries?: number };

      const status = error.response?.status;
      const canRetry = !error.response || status === 502 || status === 503;
      if (cfg && canRetry && (cfg._retries ?? 0) < 2) {
        cfg._retries = (cfg._retries ?? 0) + 1;
        const delay = cfg._retries === 1 ? 15000 : 30000;
        await new Promise((r) => setTimeout(r, delay));
        return client.request(cfg);
      }

      if (status === 401) {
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
      if (cfg && (cfg.method || 'get').toUpperCase() === 'GET') {
        const cached = await getCache(cacheKey(cfg));
        if (cached !== null) {
          return Promise.resolve({ data: cached, _fromCache: true });
        }
      }

      return Promise.reject(error);
    }
  );

  // Stale-while-revalidate: for GETs, return the cached copy immediately
  // (if any) and refresh it in the background so screens render instantly.
  const originalRequest = client.request.bind(client);
  (client as any).request = (config: AxiosRequestConfig): Promise<any> => {
    if ((config.method || 'get').toUpperCase() !== 'GET') {
      return originalRequest(config);
    }
    const key = cacheKey(config);
    return getCache(key).then((cached: any): any => {
      if (cached !== null) {
        originalRequest(config).catch(() => {});
        return Promise.resolve({ data: cached, _fromCache: true });
      }
      return originalRequest(config);
    });
  };

  return client;
}

export const authApi = makeClient(AUTH_BASE);
export const attendanceApi = makeClient(ATTENDANCE_BASE);
export const safetyApi = makeClient(SAFETY_BASE);

// Fire lightweight requests on app start so the free-tier instances are
// already warm by the time the user logs in / opens a screen.
export function warmUpBackends() {
  [authApi, attendanceApi, safetyApi].forEach((client) => {
    client.get('/').catch(() => {});
  });
}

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
  getPreferences: (role: string, recipientId: string) =>
    attendanceApi.get('/api/notification/preferences', { params: { role, recipientId } }),
  updatePreferences: (data: { role: string; recipientId: string; preferences: any[] }) =>
    attendanceApi.put('/api/notification/preferences', data),
};

export const settingsApi = {
  getSchoolInfo: () => authApi.get('/api/school/me'),
  updateSchoolInfo: (data: { name: string; location: string; level: string }) =>
    authApi.put('/api/school/me', data),
  getSchoolSettings: () => attendanceApi.get('/api/school/settings'),
  updateSchoolSettings: (data: {
    arrivalCutoff?: string;
    alertsAbsent?: boolean;
    alertsLate?: boolean;
    alertsExeat?: boolean;
  }) => attendanceApi.put('/api/school/settings', data),
};

export const changePassword = (currentPassword: string, newPassword: string) =>
  authApi.post('/api/auth/change-password', { currentPassword, newPassword });

export const reportEndpoints = {
  attendance: `${ATTENDANCE_BASE}/api/admin/reports/attendance.csv`,
  students: `${ATTENDANCE_BASE}/api/admin/reports/students.csv`,
  exeats: `${SAFETY_BASE}/api/admin/reports/exeats.csv`,
};

export async function buildReportUrl(endpoint: string): Promise<string | null> {
  const token = await SecureStore.getItemAsync('jwt_token');
  if (!token) return null;
  return `${endpoint}?token=${encodeURIComponent(token)}`;
}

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
