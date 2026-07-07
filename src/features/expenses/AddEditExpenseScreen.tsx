// 지출 추가/수정 폼 화면 (금액·카테고리·날짜·메모·영수증 사진 옵션)
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { AppText, Button, Input, Screen } from '@/core/components';
import { CATEGORIES, CATEGORY_META, Category } from '@/core/config/categories';
import { getExpense } from '@/core/db/expenseRepo';
import { colors, fonts, radii, spacing } from '@/core/theme/tokens';
import { toIsoDate } from '@/core/utils/date';
import { RootStackParamList } from '@/app/navigation/types';
import { useExpenses } from './useExpenses';

type AddExpenseRoute = RouteProp<RootStackParamList, 'AddExpense'>;

export function AddEditExpenseScreen() {
  const navigation = useNavigation();
  const route = useRoute<AddExpenseRoute>();
  const editingId = route.params?.id;
  const { add, edit, remove } = useExpenses();

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('food');
  const [note, setNote] = useState('');
  const [spentAt, setSpentAt] = useState(toIsoDate(new Date()));
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Prefill when editing an existing expense.
  useEffect(() => {
    if (!editingId) return;
    getExpense(editingId).then((expense) => {
      if (!expense) return;
      setAmount(String(expense.amount));
      setCategory(expense.category);
      setNote(expense.note ?? '');
      setSpentAt(expense.spent_at);
      setReceiptUri(expense.receipt_url);
    });
  }, [editingId]);

  const pickReceipt = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0]) {
      setReceiptUri(result.assets[0].uri);
    }
  };

  const save = async () => {
    const parsed = Number(amount.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than zero.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(spentAt)) {
      Alert.alert('Invalid date', 'Use the YYYY-MM-DD format.');
      return;
    }
    setSaving(true);
    const draft = {
      amount: parsed,
      category,
      note: note.trim() || null,
      spent_at: spentAt,
      receipt_url: receiptUri,
    };
    if (editingId) {
      await edit(editingId, draft);
    } else {
      await add(draft);
    }
    navigation.goBack();
  };

  const confirmDelete = () => {
    if (!editingId) return;
    Alert.alert('Delete expense', 'This expense will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove(editingId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.fill}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Input
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            autoFocus={!editingId}
          />

          <AppText variant="label" style={styles.sectionLabel}>
            Category
          </AppText>
          <View style={styles.categories}>
            {CATEGORIES.map((c) => {
              const selected = c === category;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <AppText
                    variant="label"
                    color={selected ? colors.onAccent : colors.navyDeepest}
                    style={styles.chipLabel}
                  >
                    {CATEGORY_META[c].glyph} {CATEGORY_META[c].label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <Input
            label="Date"
            value={spentAt}
            onChangeText={setSpentAt}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
          />
          <Input
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            placeholder="Flat white at Riverside"
          />

          <AppText variant="label" style={styles.sectionLabel}>
            Receipt (optional)
          </AppText>
          {receiptUri ? (
            <View style={styles.receiptWrap}>
              <Image source={{ uri: receiptUri }} style={styles.receipt} />
              <Button title="Remove photo" variant="ghost" onPress={() => setReceiptUri(null)} />
            </View>
          ) : (
            <Button title="Attach receipt photo" variant="secondary" onPress={pickReceipt} />
          )}

          <Button
            title={editingId ? 'Save changes' : 'Add expense'}
            onPress={save}
            loading={saving}
            style={styles.save}
          />
          {editingId && (
            <Button title="Delete" variant="ghost" onPress={confirmDelete} style={styles.delete} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  content: {
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xxxl * 2,
  },
  sectionLabel: {
    marginBottom: spacing.xs + 2,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.skyWashLight,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  chipSelected: {
    backgroundColor: colors.navyPrimary,
    borderColor: colors.navyPrimary,
  },
  chipLabel: {
    fontFamily: fonts.bodyMedium,
  },
  receiptWrap: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  receipt: {
    width: 140,
    height: 140,
    borderRadius: radii.card,
  },
  save: {
    marginTop: spacing.xxl,
  },
  delete: {
    marginTop: spacing.sm,
  },
});
