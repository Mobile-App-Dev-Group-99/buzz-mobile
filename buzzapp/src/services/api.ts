import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const LOCAL_IP = '100.112.31.152';

const AUTH_BASE = Platform.select({
  android: `http://${LOCAL_IP}:8081`,
  ios: `http://${LOCAL_IP}:8081`,
  default: 'http://localhost:8081',
});

const ATTENDANCE_BASE = Platform.select({
  android: `http://${LOCAL_IP}:8082`,
  ios: `http://${LOCAL_IP}:8082`,
  default: 'http://localhost:8082',
});

const SAFETY_BASE = Platform.select({
  android: `http://${LOCAL_IP}:8083`,
  ios: `http://${LOCAL_IP}:8083`,
  default: 'http://localhost:8083',
});

function makeClient(baseURL: string) {
  const client = axios.create({ baseURL, timeout: 15000 });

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
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const authApi = makeClient(AUTH_BASE);
export const attendanceApi = makeClient(ATTENDANCE_BASE);
export const safetyApi = makeClient(SAFETY_BASE);
