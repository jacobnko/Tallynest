// 배경 그라데이션 + safe area를 적용하는 화면 래퍼
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bgGradient, spacing } from '@/core/theme/tokens';

interface ScreenProps {
  children: React.ReactNode;
  /** Disable horizontal padding for full-bleed lists. */
  noPadding?: boolean;
  style?: ViewStyle;
}

export function Screen({ children, noPadding, style }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[...bgGradient.colors]}
      start={bgGradient.start}
      end={bgGradient.end}
      style={styles.fill}
    >
      <View
        style={[
          styles.fill,
          { paddingTop: insets.top },
          !noPadding && { paddingHorizontal: spacing.lg },
          style,
        ]}
      >
        {children}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
