// 월별 그룹 지출 목록 + 이번 달 요약 헤더 + 추가 FAB로 구성된 홈 화면
import React, { useCallback, useMemo } from 'react';
import { Pressable, SectionList, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppText, Badge, EmptyState, Screen } from '@/core/components';
import { accentGradient, colors, fonts, radii, spacing } from '@/core/theme/tokens';
import { Expense } from '@/core/db/types';
import { formatMoney } from '@/core/utils/currency';
import { currentMonthKey, monthKeyOf, monthLabel } from '@/core/utils/date';
import { useSettingsStore } from '@/core/state/settingsStore';
import { useSyncStore } from '@/core/state/syncStore';
import { RootStackParamList } from '@/app/navigation/types';
import { useExpenses } from './useExpenses';
import { ExpenseRow } from './ExpenseRow';

interface MonthSection {
  title: string;
  monthKey: string;
  total: number;
  data: Expense[];
}

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { expenses, loading, reload } = useExpenses();
  const currency = useSettingsStore((s) => s.currency);
  const syncPhase = useSyncStore((s) => s.phase);
  const pending = useSyncStore((s) => s.pending);

  // Reload whenever the screen regains focus (e.g. after add/edit).
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const sections = useMemo<MonthSection[]>(() => {
    const byMonth = new Map<string, Expense[]>();
    for (const e of expenses) {
      const key = monthKeyOf(e.spent_at);
      const bucket = byMonth.get(key);
      if (bucket) bucket.push(e);
      else byMonth.set(key, [e]);
    }
    return [...byMonth.entries()].map(([monthKey, data]) => ({
      title: monthLabel(monthKey),
      monthKey,
      total: data.reduce((sum, e) => sum + e.amount, 0),
      data,
    }));
  }, [expenses]);

  const thisMonthTotal = useMemo(() => {
    const key = currentMonthKey();
    return expenses
      .filter((e) => monthKeyOf(e.spent_at) === key)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const syncBadge =
    syncPhase === 'disabled' ? (
      <Badge label="Local only" tone="neutral" />
    ) : pending > 0 ? (
      <Badge label={`${pending} pending`} tone="warning" />
    ) : (
      <Badge label="Synced" tone="success" />
    );

  const openExpense = useCallback(
    (id: string) => navigation.navigate('AddExpense', { id }),
    [navigation],
  );

  return (
    <Screen noPadding>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <LinearGradient
            colors={[...accentGradient.colors]}
            locations={[...accentGradient.locations]}
            start={accentGradient.start}
            end={accentGradient.end}
            style={styles.summary}
          >
            <View style={styles.summaryTop}>
              <AppText variant="label" color="rgba(255,255,255,0.75)">
                THIS MONTH
              </AppText>
              {syncBadge}
            </View>
            <AppText variant="display" color={colors.onAccent} style={styles.summaryAmount}>
              {formatMoney(thisMonthTotal, currency)}
            </AppText>
            <AppText variant="caption" color="rgba(255,255,255,0.75)">
              {monthLabel(currentMonthKey())}
            </AppText>
          </LinearGradient>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <AppText variant="heading">{section.title}</AppText>
            <AppText variant="caption" style={styles.sectionTotal}>
              {formatMoney(section.total, currency)}
            </AppText>
          </View>
        )}
        renderItem={({ item }) => (
          <ExpenseRow expense={item} currency={currency} onPress={openExpense} />
        )}
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              title="No expenses yet"
              message="Your nest is empty. Tap + to record your first expense — it works even offline."
            />
          )
        }
      />
      <Pressable
        onPress={() => navigation.navigate('AddExpense')}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        accessibilityLabel="Add expense"
      >
        <AppText style={styles.fabPlus} color={colors.onAccent}>
          +
        </AppText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
  },
  summary: {
    borderRadius: radii.sheet,
    padding: spacing.xl,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  summaryAmount: {
    fontVariant: ['tabular-nums'],
    marginBottom: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTotal: {
    fontFamily: fonts.bodyMedium,
    fontVariant: ['tabular-nums'],
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xxl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.navyPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.navyDeepest,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabPressed: {
    backgroundColor: colors.navyDeepest,
  },
  fabPlus: {
    fontSize: 30,
    lineHeight: 34,
    fontFamily: fonts.display,
  },
});
