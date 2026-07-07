// Keychain/Keystore(expo-secure-store) 래퍼 — Supabase 세션 저장 어댑터 포함
import * as SecureStore from 'expo-secure-store';

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};

// Storage adapter shape expected by supabase-js — tokens land in Keychain/Keystore,
// never in plain AsyncStorage.
export const supabaseSecureStorageAdapter = {
  getItem: (key: string) => secureStorage.get(key),
  setItem: (key: string, value: string) => secureStorage.set(key, value),
  removeItem: (key: string) => secureStorage.remove(key),
};
