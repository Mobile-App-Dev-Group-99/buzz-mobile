import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { notificationApi } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  const role = await SecureStore.getItemAsync('user_role');
  const schoolId = await SecureStore.getItemAsync('user_school_id');
  if (!role || !schoolId) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) return null;

  let token: string;
  try {
    const res = await Notifications.getExpoPushTokenAsync({ projectId });
    token = res.data;
  } catch (e) {
    console.warn('Failed to get Expo push token:', e);
    return null;
  }

  const normalizedRole = role.toUpperCase();
  const userId = await SecureStore.getItemAsync('user_id');
  const parentId = await SecureStore.getItemAsync('parent_id');
  const studentId = await SecureStore.getItemAsync('student_id');
  let recipientId: string | null = null;
  if (normalizedRole === 'PARENT') recipientId = parentId;
  else if (normalizedRole === 'STUDENT') recipientId = studentId;
  else recipientId = userId;

  if (!recipientId) return token;

  try {
    await notificationApi.registerDeviceToken({
      role: normalizedRole,
      recipientId: Number(recipientId),
      token,
      platform: Platform.OS === 'android' ? 'android' : 'ios',
    });
  } catch (e) {
    console.warn('Failed to register device token:', e);
  }

  return token;
}

export async function resolveRecipient(): Promise<{ role: string; recipientId: string } | null> {
  const role = await SecureStore.getItemAsync('user_role');
  if (!role) return null;
  const normalizedRole = role.toUpperCase();
  const userId = await SecureStore.getItemAsync('user_id');
  const parentId = await SecureStore.getItemAsync('parent_id');
  const studentId = await SecureStore.getItemAsync('student_id');
  let recipientId: string | null = null;
  if (normalizedRole === 'PARENT') recipientId = parentId;
  else if (normalizedRole === 'STUDENT') recipientId = studentId;
  else recipientId = userId;
  if (!recipientId) return null;
  return { role: normalizedRole, recipientId };
}
