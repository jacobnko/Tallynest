// 폰트·DB·세션 부팅과 프로바이더를 구성하는 앱 루트 컴포넌트
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Sora_600SemiBold,
  Sora_700Bold,
} from '@expo-google-fonts/sora';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { getDb } from '@/core/db/database';
import { colors } from '@/core/theme/tokens';
import { useAuthStore } from '@/core/state/authStore';
import { useSettingsStore } from '@/core/state/settingsStore';
import { useSyncTrigger } from '@/core/sync/useSyncTrigger';
import { RootNavigator } from '@/app/navigation/RootNavigator';

function SyncBridge() {
  // Mount-level hook: reacts to network/AppState and keeps sync running.
  useSyncTrigger();
  return null;
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Sora_600SemiBold,
    Sora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const [dbReady, setDbReady] = useState(false);
  const { restore, booting, setLocked, userId } = useAuthStore();
  const biometricEnabled = useSettingsStore((s) => s.biometricEnabled);

  // Boot: open + migrate the local database, then restore the session.
  useEffect(() => {
    getDb()
      .then(() => setDbReady(true))
      .then(() => restore());
  }, [restore]);

  // Arm the biometric gate once per cold start, after session restore.
  useEffect(() => {
    if (!booting && userId && biometricEnabled) {
      setLocked(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booting]);

  if (!fontsLoaded || !dbReady || booting) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={colors.navyPrimary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SyncBridge />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: colors.bgLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
