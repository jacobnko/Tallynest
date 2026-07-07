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

  let offsetAccum = 0;
  const arcs = slices
    .filter((s) => s.value > 0)
    .map((slice, i) => {
      const fraction = total > 0 ? slice.value / total : 0;
      const dash = fraction * circumference;
      const arc = (
        <Circle
          key={i}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={slice.color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeDashoffset={-offsetAccum}
          strokeLinecap="butt"
          fill="none"
        />
      );
      offsetAccum += dash;
      return arc;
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
