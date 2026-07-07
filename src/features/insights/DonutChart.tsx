// react-native-svg로 그리는 카테고리 비중 도넛 차트
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { AppText } from '@/core/components';
import { colors } from '@/core/theme/tokens';

export interface DonutSlice {
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerCaption?: string;
}

export function DonutChart({
  slices,
  size = 180,
  strokeWidth = 22,
  centerLabel,
  centerCaption,
}: DonutChartProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  // Precompute each slice's dash length and start offset immutably.
  const visible = slices.filter((s) => s.value > 0);
  const dashes = visible.map((s) => (total > 0 ? (s.value / total) * circumference : 0));
  const arcs = visible.map((slice, i) => {
    const dash = dashes[i];
    const offset = dashes.slice(0, i).reduce((sum, d) => sum + d, 0);
    return (
      <Circle
        key={i}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={slice.color}
        strokeWidth={strokeWidth}
        strokeDasharray={`${dash} ${circumference - dash}`}
        strokeDashoffset={-offset}
        strokeLinecap="butt"
        fill="none"
      />
    );
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {/* Track ring behind the slices */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.bgMid}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Start at 12 o'clock */}
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          {arcs}
        </G>
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        {centerLabel ? (
          <AppText variant="title" style={{ fontVariant: ['tabular-nums'] }}>
            {centerLabel}
          </AppText>
        ) : null}
        {centerCaption ? <AppText variant="caption">{centerCaption}</AppText> : null}
      </View>
    </View>
  );
}
