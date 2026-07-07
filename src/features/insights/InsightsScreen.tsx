// 월 선택 + 카테고리 도넛 차트 + 브레이크다운을 보여주는 인사이트 화면
import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { AppText, Card, EmptyState, Screen } from '@/core/components';
import { CATEGORY_META } from '@/core/config/categories';
import { CategoryTotal, categoryTotals, monthlyTotals, MonthTotal } from '@/core/db/expenseRepo';
import { useAuthStore } from '@/core/state/authStore';
import { useSettingsStore } from '@/core/state/settingsStore';
import { colors, fonts, radii, spacing } from '@/core/theme/tokens';
import { formatMoney } from '@/core/utils/currency';
import { currentMonthKey, monthLabel } from '@/core/utils/date';
import { DonutChart } from './DonutChart';

export function InsightsScreen() {
  const userId = useAuthStore((s) => s.userId);
  const currency = useSettingsStore((s) => s.currency);
  const [monthKey, setMonthKey] = useState(currentMonthKey());
  const [months, setMonths] = useState<MonthTotal[]>([]);
  const [totals, setTotals] = useState<CategoryTotal[]>([]);

  const reload = useCallback(async () => {
    if (!userId) return;
    const [monthRows, categoryRows] = await Promise.all([
      monthlyTotals(userId, 6),
      categoryTotals(userId, monthKey),
    ]);
    setMonths(monthRows);
    setTotals(categoryRows);
  }, [userId, monthKey]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const monthTotal = totals.reduce((sum, t) => sum + t.total, 0);
  const slices = totals.map((t) => ({
    value: t.total,
    color: CATEGORY_META[t.category].color,
  }));

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <AppText variant="title" style={styles.title}>
          Insights
        </AppText>

        {/* Month picker — the last 6 months that have data */}
        {months.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.monthRow}>
            {months.map((m) => {
              const selected = m.monthKey === monthKey;
              return (
                <Pressable
                  key={m.monthKey}
                  onPress={() => setMonthKey(m.monthKey)}
                  style={[styles.monthChip, selected && styles.monthChipSelected]}
                >
                  <AppText
                    variant="label"
                    color={selected ? colors.onAccent : colors.navyDeepest}
                  >
                    {monthLabel(m.monthKey)}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {totals.length === 0 ? (
          <EmptyState
            title="No insights yet"
            message="Add a few expenses and your monthly breakdown will appear here."
            glyph="📊"
          />
        ) : (
          <>
            <Card style={styles.chartCard}>
              <DonutChart
                slices={slices}
                centerLabel={formatMoney(monthTotal, currency)}
                centerCaption={monthLabel(monthKey)}
              />
            </Card>

            <Card style={styles.breakdown}>
              {totals.map((t, i) => {
                const meta = CATEGORY_META[t.category];
                const share = monthTotal > 0 ? (t.total / monthTotal) * 100 : 0;
                return (
                  <View
                    key={t.category}
                    style={[styles.breakdownRow, i > 0 && styles.breakdownDivider]}
                  >
                    <View style={[styles.swatch, { backgroundColor: meta.color }]} />
                    <View style={styles.breakdownMiddle}>
                      <AppText variant="bodyMedium">{meta.label}</AppText>
                      <AppText variant="caption">
                        {t.count} {t.count === 1 ? 'expense' : 'expenses'} · {share.toFixed(0)}%
                      </AppText>
                    </View>
                    <AppText variant="bodyMedium" style={styles.breakdownAmount}>
                      {formatMoney(t.total, currency)}
                    </AppText>
                  </View>
                );
              })}
            </Card>
          </>
        )}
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
  monthRow: {
    marginBottom: spacing.lg,
    flexGrow: 0,
  },
  monthChip: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.skyWashLight,
    borderWidth: 1,
    borderColor: colors.hairline,
    marginRight: spacing.sm,
  },
  monthChipSelected: {
    backgroundColor: colors.navyPrimary,
    borderColor: colors.navyPrimary,
  },
  chartCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    marginBottom: spacing.lg,
  },
  breakdown: {
    paddingVertical: spacing.xs,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  breakdownDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 4,
    marginRight: spacing.md,
  },
  breakdownMiddle: {
    flex: 1,
  },
  breakdownAmount: {
    fontFamily: fonts.bodySemiBold,
    fontVariant: ['tabular-nums'],
  },
});
