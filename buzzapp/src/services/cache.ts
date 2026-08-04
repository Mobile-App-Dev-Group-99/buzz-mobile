import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'cache:';

export async function setCache(key: string, data: unknown): Promise<void> {
  try {
    const serialized = JSON.stringify({ timestamp: Date.now(), data });
    await AsyncStorage.setItem(PREFIX + key, serialized);
  } catch {
    // non-critical
  }
}

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.data as T;
  } catch {
    return null;
  }
}

export async function clearAllCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(k => k.startsWith(PREFIX));
    if (cacheKeys.length > 0) {
      await AsyncStorage.multiRemove(cacheKeys);
    }
  } catch {
    // non-critical
  }
}
