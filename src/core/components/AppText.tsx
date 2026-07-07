// 타이포 토큰이 적용된 공용 텍스트 컴포넌트
import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { typography } from '@/core/theme/tokens';

type Variant = keyof typeof typography;

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
}

export function AppText({ variant = 'body', color, style, children, ...rest }: AppTextProps) {
  const base = typography[variant] as TextStyle;
  return (
    <Text {...rest} style={[base, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}
