// 생체잠금·통화 등 사용자 설정을 AsyncStorage에 영속하는 스토어
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
  biometricEnabled: boolean;
  currency: string;
  setBiometricEnabled: (on: boolean) => void;
  setCurrency: (currency: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      biometricEnabled: false,
      currency: 'NZD',
      setBiometricEnabled: (on) => set({ biometricEnabled: on }),
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'tallynest-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
