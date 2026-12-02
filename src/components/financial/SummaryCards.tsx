import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { formatCurrency } from '../../utils/formatters';
import { Shadows } from '../../constants/theme';

interface SummaryCardsProps {
  income: number;
  expenses: number;
  currencySymbol?: string;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  income,
  expenses,
  currencySymbol = '₦',
}) => {
  return (
    <View style={styles.container}>
      {/* Income Card */}
      <View style={[styles.card, Shadows.card]}>
        <View style={styles.topRow}>
          <View style={[styles.iconCircle, styles.incomeIconBg]}>
            <ArrowDownLeft size={16} color="#16A34A" strokeWidth={2.5} />
          </View>
          <Text style={styles.labelText}>Income</Text>
        </View>
        <Text style={styles.amountText}>{formatCurrency(income, currencySymbol)}</Text>
      </View>

      {/* Expense Card */}
      <View style={[styles.card, Shadows.card]}>
        <View style={styles.topRow}>
          <View style={[styles.iconCircle, styles.expenseIconBg]}>
            <ArrowUpRight size={16} color="#DC2626" strokeWidth={2.5} />
          </View>
          <Text style={styles.labelText}>Expenses</Text>
        </View>
        <Text style={styles.amountText}>{formatCurrency(expenses, currencySymbol)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 14,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  incomeIconBg: {
    backgroundColor: '#E8F7EE',
  },
  expenseIconBg: {
    backgroundColor: '#FEE2E2',
  },
  labelText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#718096',
  },
  amountText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172033',
    letterSpacing: -0.3,
  },
});
