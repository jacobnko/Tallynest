// 지출 한 건을 표시하는 리스트 행 (카테고리 글리프·금액·sync 상태)
import React, { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/core/components';
import { CATEGORY_META } from '@/core/config/categories';
import { Expense } from '@/core/db/types';
import { colors, fonts, radii, spacing } from '@/core/theme/tokens';
import { formatMoney } from '@/core/utils/currency';
import { shortDateLabel } from '@/core/utils/date';

interface ExpenseRowProps {
  expense: Expense;
  currency: string;
  onPress: (id: string) => void;
}

export const ExpenseRow = memo(function ExpenseRow({ expense, currency, onPress }: ExpenseRowProps) {
  const meta = CATEGORY_META[expense.category];
  return (
    <Pressable
      onPress={() => onPress(expense.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.glyphWrap, { backgroundColor: colors.skyWashLight }]}>
        <AppText style={styles.glyph}>{meta.glyph}</AppText>
      </View>
      <View style={styles.middle}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {expense.note || meta.label}
        </AppText>
        <AppText variant="caption">
          {meta.label} · {shortDateLabel(expense.spent_at)}
        </AppText>
      </View>
      <View style={styles.right}>
        <AppText variant="bodyMedium" style={styles.amount}>
          {formatMoney(expense.amount, currency)}
        </AppText>
        {expense.sync_status === 'pending' && <View style={styles.pendingDot} />}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  pressed: {
    backgroundColor: colors.skyWashLight,
  },
  glyphWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  glyph: {
    fontSize: 18,
  },
  middle: {
    flex: 1,
    marginRight: spacing.md,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontFamily: fonts.bodySemiBold,
    fontVariant: ['tabular-nums'],
  },
  pendingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.warning,
    marginTop: spacing.xs,
  },
});
