// 프라이머리(네이비)·세컨더리(스카이)·고스트 버튼 컴포넌트
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { colors, fonts, radii, spacing } from '@/core/theme/tokens';
import { AppText } from './AppText';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

const bgByVariant: Record<Variant, string> = {
  primary: colors.navyPrimary,
  secondary: colors.skySoft,
  ghost: 'transparent',
};

const pressedBgByVariant: Record<Variant, string> = {
  primary: colors.navyDeepest,
  secondary: colors.skyWashLight,
  ghost: colors.skyWashLight,
};

const labelColorByVariant: Record<Variant, string> = {
  primary: colors.onAccent,
  secondary: colors.navyDeepest,
  ghost: colors.navyPrimary,
};

export function Button({ title, onPress, variant = 'primary', disabled, loading, style }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: pressed ? pressedBgByVariant[variant] : bgByVariant[variant] },
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={labelColorByVariant[variant]} />
      ) : (
        <AppText
          variant="bodyMedium"
          color={labelColorByVariant[variant]}
          style={{ fontFamily: fonts.bodySemiBold }}
        >
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: radii.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  disabled: {
    opacity: 0.5,
  },
});
