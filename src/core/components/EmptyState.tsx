// 일러스트 자리(placeholder 포함) + 제목 + 설명으로 구성된 빈 상태 컴포넌트
import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '@/core/theme/tokens';
import { AppText } from './AppText';

interface EmptyStateProps {
  title: string;
  message: string;
  /** Designed illustration; falls back to a soft placeholder block until assets land. */
  image?: ImageSourcePropType;
  glyph?: string;
}

export function EmptyState({ title, message, image, glyph = '🪺' }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      {image ? (
        <Image source={image} style={styles.image} resizeMode="contain" />
      ) : (
        <View style={styles.placeholder}>
          <AppText style={styles.glyph}>{glyph}</AppText>
        </View>
      )}
      <AppText variant="heading" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="caption" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xxl,
  },
  image: {
    width: 160,
    height: 160,
    marginBottom: spacing.xl,
  },
  placeholder: {
    width: 120,
    height: 120,
    borderRadius: radii.sheet,
    backgroundColor: colors.skyWashLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  glyph: {
    fontSize: 48,
  },
  title: {
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 19,
  },
});
