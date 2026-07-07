// 동기화 상태 등을 표시하는 필 형태 배지
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '@/core/theme/tokens';
import { AppText } from './AppText';

type Tone = 'success' | 'warning' | 'info' | 'neutral';

const toneColors: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: 'rgba(46,158,107,0.12)', fg: colors.success },
  warning: { bg: 'rgba(224,164,59,0.14)', fg: '#A87718' },
  info: { bg: colors.skyWashLight, fg: colors.navyPrimary },
  neutral: { bg: colors.bgMid, fg: colors.ink65 },
};

interface BadgeProps {
  label: string;
  tone?: Tone;
}

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const c = toneColors[tone];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <AppText variant="label" color={c.fg} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
  },
});
