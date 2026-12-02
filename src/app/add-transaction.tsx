import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { X, ArrowDownLeft, ArrowUpRight, Check } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../components/common/Button';
import { TransactionCategory, TransactionType } from '../types';
import { useFinance } from '../contexts/FinanceContext';
import { Input } from '../components/common/Input';
import { isValidISODate, parsePositiveMoney } from '../utils/financeValidation';

export default function AddTransactionModal() {
  const router = useRouter();
  const { id: transactionId } = useLocalSearchParams<{ id?: string }>();
  const { transactions, isLoading, error, createTransaction, updateTransaction, deleteTransaction } =
    useFinance();
  const editingId = Array.isArray(transactionId) ? transactionId[0] : transactionId;
  const existingTransaction = editingId
    ? transactions.find((transaction) => transaction.id === editingId)
    : undefined;
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('food');
  const [account, setAccount] = useState('GTBank');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  });
  const [busy, setBusy] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (!existingTransaction) return;
    setType(existingTransaction.type);
    setAmount(String(existingTransaction.amount));
    setTitle(existingTransaction.title);
    setCategory(existingTransaction.category);
    setAccount(existingTransaction.account);
    setNote(existingTransaction.note ?? '');
    setDate(existingTransaction.date);
  }, [existingTransaction]);

  const expenseCategories: { key: TransactionCategory; label: string }[] = [
    { key: 'food', label: 'Food & Dining' },
    { key: 'transport', label: 'Transport' },
    { key: 'shopping', label: 'Shopping' },
    { key: 'bills', label: 'Bills & Utilities' },
    { key: 'entertainment', label: 'Entertainment' },
    { key: 'health', label: 'Health' },
    { key: 'education', label: 'Education' },
    { key: 'other', label: 'Other' },
  ];

  const incomeCategories: { key: TransactionCategory; label: string }[] = [
    { key: 'salary', label: 'Salary' },
    { key: 'freelance', label: 'Freelance' },
    { key: 'investment', label: 'Investment' },
    { key: 'other', label: 'Other' },
  ];
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const accounts = ['GTBank', 'Cash', 'Savings Account'];
  const switchType = (nextType: TransactionType) => {
    setType(nextType);
    const allowed = nextType === 'income' ? incomeCategories : expenseCategories;
    if (!allowed.some((option) => option.key === category)) {
      setCategory(nextType === 'income' ? 'salary' : 'food');
    }
  };

  const handleSave = async () => {
    const parsedAmount = parsePositiveMoney(amount);
    if (parsedAmount === null) {
      Alert.alert('Invalid Amount', 'Enter an amount greater than zero, with at most two decimal places.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a transaction title or description.');
      return;
    }

    if (!account.trim()) {
      Alert.alert('Missing Account', 'Please choose an account.');
      return;
    }

    if (!isValidISODate(date)) {
      Alert.alert('Invalid Date', 'Enter a date in YYYY-MM-DD format.');
      return;
    }

    setBusy(true);
    try {
      const input = {
        type,
        amount: parsedAmount,
        title,
        category,
        account,
        note,
        date,
      };
      if (editingId) {
        await updateTransaction(editingId, input);
      } else {
        await createTransaction(input);
      }
      setSavedSuccess(true);
      setTimeout(() => router.back(), 600);
    } catch (saveError) {
      Alert.alert(
        'Could not save transaction',
        saveError instanceof Error ? saveError.message : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = () => {
    if (!editingId) return;
    Alert.alert('Delete Transaction', 'This transaction will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setBusy(true);
          void deleteTransaction(editingId)
            .then(() => router.back())
            .catch((deleteError: unknown) =>
              Alert.alert(
                'Could not delete transaction',
                deleteError instanceof Error ? deleteError.message : 'Please try again.',
              ),
            )
            .finally(() => setBusy(false));
        },
      },
    ]);
  };

  if (editingId && isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#16A34A" />
        </View>
      </SafeAreaView>
    );
  }

  if (editingId && !existingTransaction) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.fieldLabel}>
            {error ?? 'This transaction could not be found.'}
          </Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {editingId ? 'Edit Transaction' : 'Add Transaction'}
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeBtn}
          activeOpacity={0.7}
        >
          <X size={20} color="#172033" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Income / Expense Switcher */}
        <View style={styles.switcherContainer}>
          <TouchableOpacity
            style={[
              styles.switchBtn,
              type === 'income' && styles.switchBtnIncomeActive,
            ]}
            onPress={() => switchType('income')}
          >
            <ArrowDownLeft
              size={16}
              color={type === 'income' ? '#FFFFFF' : '#16A34A'}
              style={{ marginRight: 6 }}
            />
            <Text
              style={[
                styles.switchText,
                type === 'income' && styles.switchTextActive,
              ]}
            >
              Income
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.switchBtn,
              type === 'expense' && styles.switchBtnExpenseActive,
            ]}
            onPress={() => switchType('expense')}
          >
            <ArrowUpRight
              size={16}
              color={type === 'expense' ? '#FFFFFF' : '#DC2626'}
              style={{ marginRight: 6 }}
            />
            <Text
              style={[
                styles.switchText,
                type === 'expense' && styles.switchTextActive,
              ]}
            >
              Expense
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <View style={styles.amountCard}>
          <Text style={styles.fieldLabel}>Amount</Text>
          <View style={styles.amountInputRow}>
            <Text style={styles.currencyPrefix}>₦</Text>
            <TextInput
              style={styles.amountInput}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor="#94A3B8"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        {/* Title Input */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>Title</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Grocery shopping, Client fee"
            placeholderTextColor="#94A3B8"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.fieldBlock}>
          <Input
            label="Date (YYYY-MM-DD)"
            value={date}
            onChangeText={setDate}
            autoCapitalize="none"
            placeholder="2026-01-31"
          />
        </View>

        {/* Category Picker Chips */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.chipsContainer}>
            {categories.map((c) => (
              <TouchableOpacity
                key={c.key}
                style={[
                  styles.chip,
                  category === c.key && styles.chipActive,
                ]}
                onPress={() => setCategory(c.key)}
              >
                <Text
                  style={[
                    styles.chipText,
                    category === c.key && styles.chipTextActive,
                  ]}
                >
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Account Picker */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>Account</Text>
          <View style={styles.chipsContainer}>
            {accounts.map((acc) => (
              <TouchableOpacity
                key={acc}
                style={[
                  styles.chip,
                  account === acc && styles.chipActive,
                ]}
                onPress={() => setAccount(acc)}
              >
                <Text
                  style={[
                    styles.chipText,
                    account === acc && styles.chipTextActive,
                  ]}
                >
                  {acc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Note / Description */}
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>Description (Optional)</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="Additional notes..."
            placeholderTextColor="#94A3B8"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <View style={styles.saveContainer}>
          <Button
            title={savedSuccess ? 'Saved' : editingId ? 'Save Changes' : 'Save Transaction'}
            variant="primary"
            size="lg"
            icon={savedSuccess ? <Check size={20} color="#FFFFFF" /> : undefined}
            onPress={handleSave}
            loading={busy}
            disabled={savedSuccess}
          />
          {editingId && (
            <Button
              title="Delete Transaction"
              variant="danger"
              size="lg"
              style={styles.deleteButton}
              onPress={handleDelete}
              loading={busy}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172033',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  switcherContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 6,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  switchBtnIncomeActive: {
    backgroundColor: '#16A34A',
  },
  switchBtnExpenseActive: {
    backgroundColor: '#DC2626',
  },
  switchText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#718096',
  },
  switchTextActive: {
    color: '#FFFFFF',
  },
  amountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#718096',
    marginBottom: 8,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencyPrefix: {
    fontSize: 32,
    fontWeight: '800',
    color: '#172033',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '800',
    color: '#172033',
  },
  fieldBlock: {
    marginBottom: 18,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#172033',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  chipActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  chipText: {
    fontSize: 13,
    color: '#718096',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  saveContainer: {
    marginTop: 10,
  },
  deleteButton: {
    marginTop: 12,
  },
});
