import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Bell, Plus, UserRound } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BalanceCard } from '../../components/financial/BalanceCard';
import { SummaryCards } from '../../components/financial/SummaryCards';
import { QuickActions } from '../../components/financial/QuickActions';
import { CashFlowChart } from '../../components/financial/CashFlowChart';
import { CategoryDonutChart } from '../../components/financial/CategoryDonutChart';
import { TransactionItem } from '../../components/financial/TransactionItem';
import { Shadows } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { getProfileAvatar, getProfileName } from '../../utils/profile';
import { useFinance } from '../../contexts/FinanceContext';
import { SpendingCategorySummary, CashFlowDataPoint } from '../../types';

const CATEGORY_COLORS: Record<string, string> = {
  food: '#F59E0B',
  transport: '#3B82F6',
  shopping: '#EC4899',
  bills: '#8B5CF6',
  entertainment: '#10B981',
  health: '#EF4444',
  education: '#06B6D4',
  other: '#64748B',
};

function localDate() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export default function HomeScreen() {
  const router = useRouter();
  const [chartMonthOffset, setChartMonthOffset] = useState(0);
  const { user, isPreview, previewProfile } = useAuth();
  const { transactions, isLoading, error, refresh } = useFinance();
  const profileName = isPreview ? previewProfile.fullName : getProfileName(user);
  const avatarUrl = isPreview ? previewProfile.avatarUrl : getProfileAvatar(user);
  const today = localDate();
  const mostRecentMonth = transactions.reduce(
    (latest, transaction) =>
      transaction.date.slice(0, 7) > latest ? transaction.date.slice(0, 7) : latest,
    today.slice(0, 7),
  );
  const dashboardMonthKey = isPreview ? mostRecentMonth : today.slice(0, 7);
  const currentMonthTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(dashboardMonthKey),
  );
  const chartMonthDate = new Date();
  if (isPreview) {
    chartMonthDate.setFullYear(Number(dashboardMonthKey.slice(0, 4)));
    chartMonthDate.setMonth(Number(dashboardMonthKey.slice(5, 7)) - 1);
  }
  chartMonthDate.setDate(1);
  chartMonthDate.setMonth(chartMonthDate.getMonth() - chartMonthOffset);
  const chartMonthKey = `${chartMonthDate.getFullYear()}-${String(
    chartMonthDate.getMonth() + 1,
  ).padStart(2, '0')}`;
  const chartMonthTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(chartMonthKey),
  );
  const chartPeriodLabel = chartMonthOffset
    ? chartMonthDate.toLocaleDateString('en-NG', { month: 'long' })
    : isPreview
      ? 'Demo Month'
      : 'This Month';
  const monthlyIncome = currentMonthTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const monthlyExpenses = currentMonthTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const recordedBalance = transactions.reduce(
    (total, transaction) =>
      total + (transaction.type === 'income' ? transaction.amount : -transaction.amount),
    0,
  );
  const weeklyCashFlow: CashFlowDataPoint[] = Array.from({ length: 5 }, (_, index) => {
    const weekTransactions = chartMonthTransactions.filter((transaction) => {
      const day = Number(transaction.date.slice(8, 10));
      return Math.min(Math.floor((day - 1) / 7), 4) === index;
    });
    return {
      period: `W${index + 1}`,
      income: weekTransactions
        .filter((transaction) => transaction.type === 'income')
        .reduce((total, transaction) => total + transaction.amount, 0),
      expense: weekTransactions
        .filter((transaction) => transaction.type === 'expense')
        .reduce((total, transaction) => total + transaction.amount, 0),
    };
  });
  const categoryTotals = new Map<string, { label: string; amount: number; color: string }>();
  currentMonthTransactions
    .filter((transaction) => transaction.type === 'expense')
    .forEach((transaction) => {
      const existing = categoryTotals.get(transaction.category);
      categoryTotals.set(transaction.category, {
        label: transaction.categoryLabel,
        amount: (existing?.amount ?? 0) + transaction.amount,
        color: CATEGORY_COLORS[transaction.category] ?? CATEGORY_COLORS.other,
      });
    });
  const spendingCategories: SpendingCategorySummary[] = Array.from(categoryTotals.entries())
    .map(([category, value]) => ({
      category: value.label,
      amount: value.amount,
      percentage: monthlyExpenses ? Math.round((value.amount / monthlyExpenses) * 100) : 0,
      color: CATEGORY_COLORS[category] ?? value.color,
    }))
    .sort((a, b) => b.amount - a.amount);

  const handleAddTransaction = () => {
    router.push('/add-transaction');
  };

  const chooseChartPeriod = () => {
    Alert.alert('Cash Flow Period', 'Choose the month to display.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'This Month', onPress: () => setChartMonthOffset(0) },
      { text: 'Last Month', onPress: () => setChartMonthOffset(1) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Greeting */}
        <View style={styles.headerRow}>
          <View style={styles.userInfo}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <UserRound size={22} color="#16A34A" />
              </View>
            )}
            <View style={styles.greetingCol}>
              <Text style={styles.greetingText}>
                Hello, {profileName.split(' ')[0]} 👋
              </Text>
              <Text style={styles.subGreetingText}>Good morning!</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.bellButton} activeOpacity={0.7} onPress={() => router.push('/notifications')}>
            <Bell size={20} color="#172033" />
          </TouchableOpacity>
        </View>

        {error && (
          <TouchableOpacity style={styles.errorBanner} onPress={() => void refresh()}>
            <Text style={styles.errorText}>{error}</Text>
          </TouchableOpacity>
        )}

        {isLoading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#16A34A" />
            <Text style={styles.loadingText}>Loading your saved finances...</Text>
          </View>
        )}

        {/* Total Balance Card */}
        <BalanceCard
          balance={recordedBalance}
          percentageChange="Saved records only"
        />

        {/* Income & Expense Summary Cards */}
        <SummaryCards
          income={monthlyIncome}
          expenses={monthlyExpenses}
        />

        {/* Quick Actions Row */}
        <QuickActions onAddPress={handleAddTransaction} />

        {/* Cash Flow Chart */}
        <CashFlowChart
          data={weeklyCashFlow}
          periodLabel={chartPeriodLabel}
          onPeriodPress={chooseChartPeriod}
        />

        {/* Spending by Category */}
        <CategoryDonutChart categories={spendingCategories} />

        {/* Recent Transactions Section */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/transactions')}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.transactionsCard, Shadows.card]}>
            {transactions.slice(0, 4).map((tx, index) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                showBorder={index < Math.min(transactions.length, 4) - 1}
                onPress={() => router.push('/(tabs)/transactions')}
              />
            ))}
            {!isLoading && transactions.length === 0 && (
              <View style={styles.emptyTransactions}>
                <Text style={styles.emptyTransactionsTitle}>No saved transactions yet</Text>
                <Text style={styles.emptyTransactionsText}>
                  Add an income or expense to see your financial summary.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Floating Add Action Button */}
      <TouchableOpacity
        style={[styles.floatingAddBtn, Shadows.floatingButton]}
        activeOpacity={0.85}
        onPress={handleAddTransaction}
      >
        <Plus size={26} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 90,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#E8F7EE',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7EE',
  },
  greetingCol: {
    justifyContent: 'center',
  },
  greetingText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172033',
  },
  subGreetingText: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
  },
  bellButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    position: 'relative',
  },
  recentSection: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172033',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16A34A',
  },
  transactionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  floatingAddBtn: {
    position: 'absolute',
    bottom: 24,
    right: 22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  loadingText: {
    color: '#718096',
    fontSize: 13,
  },
  emptyTransactions: {
    paddingVertical: 22,
    alignItems: 'center',
  },
  emptyTransactionsTitle: {
    fontSize: 14,
    color: '#172033',
    fontWeight: '600',
  },
  emptyTransactionsText: {
    fontSize: 12,
    color: '#718096',
    marginTop: 4,
    textAlign: 'center',
  },
});
