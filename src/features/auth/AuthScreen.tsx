// Google/Apple SSO와 로컬 모드 진입을 제공하는 로그인 화면
import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { AppText, Button, Screen } from '@/core/components';
import { colors, radii, spacing } from '@/core/theme/tokens';
import { useAuthStore } from '@/core/state/authStore';
import { isSupabaseConfigured } from '@/core/config/env';

export function AuthScreen() {
  const { signInWithGoogle, signInWithApple, signInLocal } = useAuthStore();
  const [busy, setBusy] = useState<string | null>(null);

  const handle = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    try {
      await fn();
    } catch (e) {
      Alert.alert('Sign-in failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <View style={styles.hero}>
        {/* Placeholder mark — replaced by the designed nest illustration */}
        <View style={styles.logoPlaceholder}>
          <AppText style={styles.logoGlyph}>🪺</AppText>
        </View>
        <AppText variant="display" style={styles.title}>
          Tallynest
        </AppText>
        <AppText variant="caption" style={styles.tagline}>
          Every dollar, safely nested.
        </AppText>
      </View>

      <View style={styles.actions}>
        <Button
          title="Continue with Google"
          onPress={() => handle('google', signInWithGoogle)}
          loading={busy === 'google'}
          disabled={!isSupabaseConfigured}
        />
        {Platform.OS === 'ios' && (
          <Button
            title="Continue with Apple"
            variant="secondary"
            onPress={() => handle('apple', signInWithApple)}
            loading={busy === 'apple'}
            disabled={!isSupabaseConfigured}
            style={styles.gap}
          />
        )}
        <Button
          title="Use offline (no account)"
          variant="ghost"
          onPress={() => handle('local', signInLocal)}
          loading={busy === 'local'}
          style={styles.gap}
        />
        {!isSupabaseConfigured && (
          <AppText variant="caption" style={styles.note}>
            Cloud sign-in is disabled until Supabase credentials are configured. Offline mode has
            every feature except sync.
          </AppText>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: radii.sheet,
    backgroundColor: colors.skyWashLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  logoGlyph: {
    fontSize: 44,
  },
  title: {
    marginBottom: spacing.xs,
  },
  tagline: {
    color: colors.ink65,
  },
  actions: {
    paddingBottom: spacing.xxxl + spacing.lg,
  },
  gap: {
    marginTop: spacing.md,
  },
  note: {
    marginTop: spacing.lg,
    textAlign: 'center',
    lineHeight: 18,
  },
});
