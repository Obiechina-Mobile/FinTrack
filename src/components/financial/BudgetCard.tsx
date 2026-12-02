import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Utensils, Car, ShoppingBag, Zap, DollarSign } from 'lucide-react-native';
import { Budget } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { ProgressBar } from '../common/ProgressBar';
import { Shadows } from '../../constants/theme';

interface BudgetCardProps {
  budget: Budget;
  onPress?: () => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({ budget, onPress }) => {
  const percentage = budget.allocatedAmount
    ? Math.round((budget.spentAmount / budget.allocatedAmount) * 100)
    : 0;
  const remaining = Math.max(budget.allocatedAmount - budget.spentAmount, 0);
  const isNearLimit = percentage >= 85;
  const isOverBudget = percentage > 100;

  const getIcon = () => {
    switch (budget.category) {
      case 'food':
        return <Utensils size={20} color="#F59E0B" />;
      case 'transport':
        return <Car size={20} color="#3B82F6" />;
      case 'shopping':
        return <ShoppingBag size={20} color="#EC4899" />;
      case 'bills':
        return <Zap size={20} color="#8B5CF6" />;
      default:
        return <DollarSign size={20} color="#16A34A" />;
    }
  };

  const getProgressColor = () => {
    if (isOverBudget) return '#DC2626';
    if (isNearLimit) return '#D97706';
    return '#16A34A';
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.container, Shadows.card]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <View style={[styles.iconBox, { backgroundColor: `${budget.color}15` }]}>
            {getIcon()}
          </View>
          <View>
            <Text style={styles.categoryName}>{budget.categoryLabel}</Text>
            <Text style={styles.amountRatio}>
              {formatCurrency(budget.spentAmount)} / {formatCurrency(budget.allocatedAmount)}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.percentagePill,
            isOverBudget
              ? styles.pillRed
              : isNearLimit
              ? styles.pillAmber
              : styles.pillGreen,
          ]}
        >
          <Text
            style={[
              styles.percentageText,
              isOverBudget
                ? styles.textRed
                : isNearLimit
                ? styles.textAmber
                : styles.textGreen,
            ]}
          >
            {percentage}%
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <ProgressBar progress={percentage} color={getProgressColor()} height={8} />
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.remainingText}>
          {isOverBudget
            ? `Exceeded by ${formatCurrency(budget.spentAmount - budget.allocatedAmount)}`
            : `${formatCurrency(remaining)} remaining`}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172033',
  },
  amountRatio: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
    fontWeight: '500',
  },
  percentagePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pillGreen: {
    backgroundColor: '#E8F7EE',
  },
  pillAmber: {
    backgroundColor: '#FEF3C7',
  },
  pillRed: {
    backgroundColor: '#FEE2E2',
  },
  percentageText: {
    fontSize: 13,
    fontWeight: '700',
  },
  textGreen: {
    color: '#16A34A',
  },
  textAmber: {
    color: '#D97706',
  },
  textRed: {
    color: '#DC2626',
  },
  progressSection: {
    marginBottom: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  remainingText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
});
