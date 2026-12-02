import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Plus, PieChart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BudgetCard } from '../../components/financial/BudgetCard';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Button } from '../../components/common/Button';
import { Shadows } from '../../constants/theme';
import { formatCurrency } from '../../utils/formatters';
import { useFinance } from '../../contexts/FinanceContext';

export default function BudgetsScreen() {
  const router = useRouter();
  const { budgets, isLoading, error, refresh } = useFinance();
  const totalAllocated = budgets.reduce((sum, budget) => sum + budget.allocatedAmount, 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spentAmount, 0);
  const overallPercentage = totalAllocated
    ? Math.round((totalSpent / totalAllocated) * 100)
    : 0;
  const totalRemaining = totalAllocated - totalSpent;
  const overBudget = totalRemaining < 0;

  const handleCreateBudget = () => router.push('/budget-form');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Header */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>Budgets</Text>
          <TouchableOpacity
            style={styles.addBtnSmall}
            activeOpacity={0.8}
            onPress={handleCreateBudget}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        {error && (
          <TouchableOpacity style={styles.errorBanner} onPress={() => void refresh()}>
            <Text style={styles.errorText}>{error}</Text>
          </TouchableOpacity>
        )}

        {/* Monthly Budget Summary Card */}
        <View style={[styles.summaryCard, Shadows.card]}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summarySub}>Monthly Budget</Text>
              <Text style={styles.summaryAmount}>{formatCurrency(totalAllocated)}</Text>
            </View>
            <View style={styles.percentagePill}>
              <Text style={styles.percentageText}>{overallPercentage}%</Text>
            </View>
          </View>

          <View style={styles.progressWrapper}>
            <ProgressBar
              progress={overallPercentage}
              color="#16A34A"
              height={10}
            />
          </View>

          <View style={styles.summaryStatsRow}>
            <View>
              <Text style={styles.statLabel}>Spent</Text>
              <Text style={[styles.statValue, { color: '#DC2626' }]}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.statLabel}>{overBudget ? 'Over Budget' : 'Remaining'}</Text>
              <Text style={[styles.statValue, { color: overBudget ? '#DC2626' : '#16A34A' }]}>
                {formatCurrency(Math.abs(totalRemaining))}
              </Text>
            </View>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <Text style={styles.categoryCount}>
            {budgets.length} Active Budgets
          </Text>
        </View>

        {/* Category Budget Cards */}
        {isLoading ? (
          <View style={styles.emptyState}><ActivityIndicator color="#16A34A" /></View>
        ) : budgets.length ? (
          budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onPress={() =>
                router.push({ pathname: '/budget-form', params: { id: budget.id } })
              }
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <PieChart size={28} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No budgets for this month</Text>
            <Text style={styles.emptyText}>Create a category budget to track your spending.</Text>
          </View>
        )}

        {/* Create Budget Action Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="+ Create Budget"
            variant="primary"
            size="lg"
            onPress={handleCreateBudget}
          />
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.4,
  },
  addBtnSmall: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summarySub: {
    fontSize: 13,
    color: '#718096',
    fontWeight: '500',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 26,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.5,
  },
  percentagePill: {
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
  },
  progressWrapper: {
    marginBottom: 16,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172033',
  },
  categoryCount: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 12,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: '#172033',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
  },
  errorBanner: {
    padding: 12,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
  },
});
