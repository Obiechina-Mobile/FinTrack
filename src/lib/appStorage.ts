import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const SECURE_STORE_KEY_PATTERN = /^[A-Za-z0-9._-]+$/;

function assertSecureStoreKey(key: string) {
  if (typeof key !== 'string' || !SECURE_STORE_KEY_PATTERN.test(key)) {
    throw new Error(
      'Invalid secure storage key. Keys must be non-empty and contain only letters, numbers, ".", "-", and "_".',
    );
  }
}

export const appStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
    }

    assertSecureStoreKey(key);
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
      }
      return;
    }

    assertSecureStoreKey(key);
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
      return;
    }

    assertSecureStoreKey(key);
    await SecureStore.deleteItemAsync(key);
  },
};
