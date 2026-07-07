// 흰색 서피스 + 헤어라인 보더 + 소프트 섀도 카드 컨테이너
import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { cardShadow, colors, radii, spacing } from '@/core/theme/tokens';

export function Card({ style, children, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
    padding: spacing.lg,
    ...cardShadow,
  },
});
