// 생체잠금 토글·통화 선택·데이터 초기화·로그아웃을 제공하는 설정 화면
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { AppText, Badge, Card, Screen } from '@/core/components';
import { isSupabaseConfigured } from '@/core/config/env';
import { resetDatabase } from '@/core/db/database';
import { isBiometricAvailable } from '@/core/security/biometrics';
import { useAuthStore } from '@/core/state/authStore';
import { useSettingsStore } from '@/core/state/settingsStore';
import { useSyncStore } from '@/core/state/syncStore';
import { colors, spacing } from '@/core/theme/tokens';

const CURRENCIES = ['NZD', 'AUD', 'USD', 'KRW'];

export function SettingsScreen() {
  const { email, localMode, signOut } = useAuthStore();
  const { biometricEnabled, setBiometricEnabled, currency, setCurrency } = useSettingsStore();
  const syncPhase = useSyncStore((s) => s.phase);
  const lastSyncAt = useSyncStore((s) => s.lastSyncAt);

  const toggleBiometric = async (on: boolean) => {
    if (on && !(await isBiometricAvailable())) {
      Alert.alert(
        'Biometrics unavailable',
        'Set up Face ID / fingerprint on this device first.',
      );
      return;
    }
    setBiometricEnabled(on);
  };

  const confirmReset = () => {
    Alert.alert('Reset local data', 'All expenses stored on this device will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await resetDatabase();
          Alert.alert('Done', 'Local data has been cleared.');
        },
      },
    ]);
  };

  const confirmSignOut = () => {
    Alert.alert('Log out', 'You can sign back in anytime.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <AppText variant="title" style={styles.title}>
          Settings
        </AppText>

        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <AppText variant="bodyMedium">Account</AppText>
              <AppText variant="caption">
                {localMode ? 'Offline mode (no account)' : email ?? 'Signed in'}
              </AppText>
            </View>
            {localMode ? (
              <Badge label="Local" tone="neutral" />
            ) : (
              <Badge label="Cloud" tone="info" />
            )}
          </View>
          <View style={[styles.row, styles.divider]}>
            <View style={styles.rowText}>
              <AppText variant="bodyMedium">Sync</AppText>
              <AppText variant="caption">
                {syncPhase === 'disabled'
                  ? isSupabaseConfigured
                    ? 'Disabled in offline mode'
                    : 'Supabase not configured yet'
                  : lastSyncAt
                    ? `Last synced ${new Date(lastSyncAt).toLocaleString()}`
                    : 'Not synced yet'}
              </AppText>
            </View>
          </View>
        </Card>

        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <AppText variant="bodyMedium">Biometric lock</AppText>
              <AppText variant="caption">Require Face ID / fingerprint on launch</AppText>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={toggleBiometric}
              trackColor={{ true: colors.navyPrimary, false: colors.bgDeep }}
              thumbColor={colors.surface}
            />
          </View>
          <View style={[styles.row, styles.divider]}>
            <View style={styles.rowText}>
              <AppText variant="bodyMedium">Currency</AppText>
              <AppText variant="caption">Used for display only</AppText>
            </View>
            <View style={styles.currencyRow}>
              {CURRENCIES.map((c) => {
                const selected = c === currency;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCurrency(c)}
                    style={[styles.currencyChip, selected && styles.currencyChipSelected]}
                  >
                    <AppText
                      variant="label"
                      color={selected ? colors.onAccent : colors.navyDeepest}
                    >
                      {c}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>

        <Card style={styles.card}>
          <Pressable onPress={confirmReset} style={styles.row}>
            <AppText variant="bodyMedium" color={colors.error}>
              Reset local data
            </AppText>
          </Pressable>
          <Pressable onPress={confirmSignOut} style={[styles.row, styles.divider]}>
            <AppText variant="bodyMedium" color={colors.error}>
              Log out
            </AppText>
          </Pressable>
        </Card>

        <AppText variant="caption" style={styles.footer}>
          Tallynest · v1.0.0
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxxl * 2,
  },
  title: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  card: {
    marginBottom: spacing.lg,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
  rowText: {
    flex: 1,
    marginRight: spacing.md,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  currencyChip: {
    borderRadius: 999,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.skyWashLight,
  },
  currencyChipSelected: {
    backgroundColor: colors.navyPrimary,
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
