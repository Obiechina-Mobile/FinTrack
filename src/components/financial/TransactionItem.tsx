import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  Briefcase,
  Utensils,
  Car,
  ShoppingBag,
  Zap,
  Activity,
  Laptop,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  Coffee,
} from 'lucide-react-native';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
  showBorder?: boolean;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onPress,
  showBorder = true,
}) => {
  const isIncome = transaction.type === 'income';

  // Render proper icon and color according to category
  const getCategoryMeta = () => {
    switch (transaction.category) {
      case 'salary':
      case 'freelance':
      case 'investment':
        return {
          icon: <Briefcase size={18} color="#16A34A" strokeWidth={2} />,
          bgColor: '#E8F7EE',
        };
      case 'food':
        return {
          icon: <Utensils size={18} color="#F59E0B" strokeWidth={2} />,
          bgColor: '#FEF3C7',
        };
      case 'transport':
        return {
          icon: <Car size={18} color="#3B82F6" strokeWidth={2} />,
          bgColor: '#EFF6FF',
        };
      case 'shopping':
        return {
          icon: <ShoppingBag size={18} color="#EC4899" strokeWidth={2} />,
          bgColor: '#FCE7F3',
        };
      case 'bills':
        return {
          icon: <Zap size={18} color="#8B5CF6" strokeWidth={2} />,
          bgColor: '#F3E8FF',
        };
      case 'health':
        return {
          icon: <Activity size={18} color="#EF4444" strokeWidth={2} />,
          bgColor: '#FEE2E2',
        };
      default:
        return {
          icon: <DollarSign size={18} color="#64748B" strokeWidth={2} />,
          bgColor: '#F1F5F9',
        };
    }
  };

  const meta = getCategoryMeta();

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.container, showBorder && styles.bottomBorder]}
    >
      <View style={styles.leftRow}>
        <View style={[styles.iconWrapper, { backgroundColor: meta.bgColor }]}>
          {meta.icon}
        </View>
        <View style={styles.textColumn}>
          <Text style={styles.title} numberOfLines={1}>
            {transaction.title}
          </Text>
          <Text style={styles.subtitle}>
            {transaction.categoryLabel} • {transaction.formattedDate}
          </Text>
        </View>
      </View>

      <View style={styles.amountContainer}>
        <Text
          style={[
            styles.amount,
            isIncome ? styles.incomeAmount : styles.expenseAmount,
          ]}
        >
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  bottomBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textColumn: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172033',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    color: '#718096',
    marginTop: 3,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  incomeAmount: {
    color: '#16A34A',
  },
  expenseAmount: {
    color: '#DC2626',
  },
});
