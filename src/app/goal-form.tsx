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
import { isValidISODate, parsePositiveMoney } from '../utils/financeValidation';

export default function GoalFormScreen() {
  const router = useRouter();
  const { id: routeId } = useLocalSearchParams<{ id?: string }>();
  const id = Array.isArray(routeId) ? routeId[0] : routeId;
  const {
    goals,
    isLoading,
    error,
    createGoal,
    updateGoal,
    deleteGoal,
    addGoalContribution,
  } = useFinance();
  const existingGoal = id ? goals.find((goal) => goal.id === id) : undefined;
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('General');
  const [contributionAmount, setContributionAmount] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!existingGoal) return;
    setName(existingGoal.name);
    setTargetAmount(String(existingGoal.targetAmount));
    setTargetDate(existingGoal.targetDateValue ?? '');
    setCategory(existingGoal.category);
  }, [existingGoal]);

  const save = async () => {
    const parsedTarget = parsePositiveMoney(targetAmount);
    if (!name.trim()) {
      Alert.alert('Missing Goal Name', 'Enter a name for your savings goal.');
      return;
    }
    if (parsedTarget === null) {
      Alert.alert('Invalid Target', 'Enter an amount greater than zero, with at most two decimal places.');
      return;
    }
    if (
      targetDate &&
      !isValidISODate(targetDate)
    ) {
      Alert.alert('Invalid Date', 'Enter a target date in YYYY-MM-DD format or leave it blank.');
      return;
    }

    setBusy(true);
    try {
      const input = {
        name,
        targetAmount: parsedTarget,
        targetDate: targetDate || null,
        category: category.trim() || 'General',
        iconName: existingGoal?.iconName ?? 'target',
        color: existingGoal?.color ?? '#16A34A',
      };
      if (id) await updateGoal(id, input);
      else await createGoal(input);
      router.back();
    } catch (saveError) {
      Alert.alert(
        'Could not save goal',
        saveError instanceof Error ? saveError.message : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const addContribution = async () => {
    const amount = parsePositiveMoney(contributionAmount);
    if (!id || amount === null) {
      Alert.alert('Invalid Contribution', 'Enter an amount greater than zero, with at most two decimal places.');
      return;
    }
    setBusy(true);
    try {
      await addGoalContribution({ goalId: id, amount });
      setContributionAmount('');
      Alert.alert('Contribution Saved', 'Your contribution was recorded.');
    } catch (contributionError) {
      Alert.alert(
        'Could not record contribution',
        contributionError instanceof Error ? contributionError.message : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    if (!id) return;
    Alert.alert(
      'Delete Goal',
      'This goal and its contribution history will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setBusy(true);
            void deleteGoal(id)
              .then(() => router.back())
              .catch((deleteError: unknown) =>
                Alert.alert(
                  'Could not delete goal',
                  deleteError instanceof Error ? deleteError.message : 'Please try again.',
                ),
              )
              .finally(() => setBusy(false));
          },
        },
      ],
    );
  };

  if (id && isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}><ActivityIndicator color="#16A34A" /></View>
      </SafeAreaView>
    );
  }

  if (id && !existingGoal) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error ?? 'This savings goal could not be found.'}</Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>{id ? 'Edit Savings Goal' : 'Create Savings Goal'}</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <X size={20} color="#172033" />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {error && <Text style={styles.errorText}>{error}</Text>}
        <Input label="Goal Name" value={name} onChangeText={setName} placeholder="e.g. Emergency fund" />
        <Input
          label="Target Amount (₦)"
          value={targetAmount}
          onChangeText={setTargetAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
        />
        <Input
          label="Target Date (optional, YYYY-MM-DD)"
          value={targetDate}
          onChangeText={setTargetDate}
          placeholder="2027-01-31"
        />
        <Input
          label="Category"
          value={category}
          onChangeText={setCategory}
          placeholder="General"
        />
        <Button
          title={id ? 'Save Changes' : 'Create Goal'}
          size="lg"
          onPress={save}
          loading={busy}
        />
        {id && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>Record a Contribution</Text>
            <Text style={styles.progressText}>
              Saved: ₦{existingGoal?.savedAmount.toLocaleString('en-NG') ?? '0'}
            </Text>
            <Input
              label="Contribution Amount (₦)"
              value={contributionAmount}
              onChangeText={setContributionAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />
            <Button
              title="Save Contribution"
              variant="secondary"
              size="lg"
              onPress={addContribution}
              loading={busy}
            />
            <Button
              title="Delete Goal"
              variant="danger"
              size="lg"
              style={styles.deleteButton}
              onPress={confirmDelete}
              loading={busy}
            />
          </>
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
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 22 },
  sectionTitle: { color: '#172033', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  progressText: { color: '#718096', fontSize: 13, marginBottom: 16 },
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
