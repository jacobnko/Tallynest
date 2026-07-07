// 생체인증으로 앱 잠금을 해제하는 게이트 화면
import React, { useCallback, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, Screen } from '@/core/components';
import { colors, radii, spacing } from '@/core/theme/tokens';
import { authenticate } from '@/core/security/biometrics';
import { useAuthStore } from '@/core/state/authStore';

export function LockScreen() {
  const setLocked = useAuthStore((s) => s.setLocked);

  const unlock = useCallback(async () => {
    const ok = await authenticate();
    if (ok) setLocked(false);
  }, [setLocked]);

  // Prompt as soon as the gate shows.
  useEffect(() => {
    unlock();
  }, [unlock]);

  return (
    <Screen>
      <View style={styles.center}>
        <View style={styles.shield}>
          <AppText style={styles.glyph}>🔒</AppText>
        </View>
        <AppText variant="title" style={styles.title}>
          Tallynest is locked
        </AppText>
        <AppText variant="caption" style={styles.caption}>
          Unlock with Face ID or your device passcode.
        </AppText>
        <Button title="Unlock" onPress={unlock} style={styles.button} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shield: {
    width: 96,
    height: 96,
    borderRadius: radii.sheet,
    backgroundColor: colors.skyWashLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  glyph: {
    fontSize: 40,
  },
  title: {
    marginBottom: spacing.sm,
  },
  caption: {
    marginBottom: spacing.xxl,
  },
  button: {
    alignSelf: 'stretch',
    marginHorizontal: spacing.xxl,
  },
});
