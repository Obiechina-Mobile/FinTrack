import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useFinance } from '../contexts/FinanceContext';
import { TransactionCategory } from '../types';
import { parsePositiveMoney } from '../utils/financeValidation';

const categories: { key: TransactionCategory; label: string }[] = [
  { key: 'food', label: 'Food & Dining' },
  { key: 'transport', label: 'Transport' },
  { key: 'shopping', label: 'Shopping' },
  { key: 'bills', label: 'Bills & Utilities' },
  { key: 'entertainment', label: 'Entertainment' },
  { key: 'health', label: 'Health' },
  { key: 'education', label: 'Education' },
  { key: 'other', label: 'Other' },
];

export default function BudgetFormScreen() {
  const router = useRouter();
  const { id: routeId } = useLocalSearchParams<{ id?: string }>();
  const id = Array.isArray(routeId) ? routeId[0] : routeId;
  const { budgets, isLoading, error, createBudget, updateBudget, deleteBudget } = useFinance();
  const existingBudget = id ? budgets.find((budget) => budget.id === id) : undefined;
  const [category, setCategory] = useState<TransactionCategory>('food');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!existingBudget) return;
    setCategory(existingBudget.category);
    setAmount(String(existingBudget.allocatedAmount));
  }, [existingBudget]);

  const save = async () => {
    const allocatedAmount = parsePositiveMoney(amount);
    if (allocatedAmount === null) {
      Alert.alert('Invalid Amount', 'Enter an amount greater than zero, with at most two decimal places.');
      return;
    }

    setBusy(true);
    try {
      const input = {
        category,
        allocatedAmount,
        color: existingBudget?.color ?? '#16A34A',
        iconName: existingBudget?.iconName ?? 'wallet',
      };
      if (id) await updateBudget(id, input);
      else await createBudget(input);
      router.back();
    } catch (saveError) {
      Alert.alert(
        'Could not save budget',
        saveError instanceof Error ? saveError.message : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    if (!id) return;
    Alert.alert('Delete Budget', 'This budget will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setBusy(true);
          void deleteBudget(id)
            .then(() => router.back())
            .catch((deleteError: unknown) =>
              Alert.alert(
                'Could not delete budget',
                deleteError instanceof Error ? deleteError.message : 'Please try again.',
              ),
            )
            .finally(() => setBusy(false));
        },
      },
    ]);
  };

  if (id && isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}><ActivityIndicator color="#16A34A" /></View>
      </SafeAreaView>
    );
  }

  if (id && !existingBudget) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error ?? 'This budget could not be found.'}</Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>{id ? 'Edit Budget' : 'Create Budget'}</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <X size={20} color="#172033" />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {error && <Text style={styles.errorText}>{error}</Text>}
        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.map((option) => (
            <TouchableOpacity
              key={option.key}
              onPress={() => setCategory(option.key)}
              style={[styles.chip, category === option.key && styles.chipSelected]}
            >
              <Text style={[styles.chipText, category === option.key && styles.chipTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Input
          label="Monthly limit (₦)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
        />
        <Text style={styles.hint}>
          Spending is calculated from this month’s saved expense transactions in this category.
        </Text>
        <Button
          title={id ? 'Save Changes' : 'Create Budget'}
          size="lg"
          onPress={save}
          loading={busy}
        />
        {id && (
          <Button
            title="Delete Budget"
            variant="danger"
            size="lg"
            style={styles.deleteButton}
            onPress={confirmDelete}
            loading={busy}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F7F9FC' },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { color: '#172033', fontSize: 18, fontWeight: '700' },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  content: { padding: 20, paddingBottom: 40 },
  label: { color: '#172033', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  chipSelected: { backgroundColor: '#16A34A', borderColor: '#16A34A' },
  chipText: { color: '#718096', fontSize: 13, fontWeight: '500' },
  chipTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  hint: { color: '#718096', fontSize: 12, marginTop: -8, marginBottom: 20 },
  errorText: {
    color: '#B91C1C',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 13,
  },
  deleteButton: { marginTop: 12 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
});
