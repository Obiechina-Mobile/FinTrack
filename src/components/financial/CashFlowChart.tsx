import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { CashFlowDataPoint } from '../../types';
import { Shadows } from '../../constants/theme';
import { formatCompactCurrency } from '../../utils/formatters';

interface CashFlowChartProps {
  data: CashFlowDataPoint[];
  periodLabel?: string;
  onPeriodPress?: () => void;
}

export const CashFlowChart: React.FC<CashFlowChartProps> = ({
  data,
  periodLabel = 'This Month',
  onPeriodPress,
}) => {
  // Find maximum value to normalize bar heights
  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.income, d.expense)),
    100000
  );

  return (
    <View style={[styles.container, Shadows.card]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Cash Flow</Text>
        <TouchableOpacity
          style={styles.periodPill}
          activeOpacity={0.7}
          disabled={!onPeriodPress}
          onPress={onPeriodPress}
        >
          <Text style={styles.periodText}>{periodLabel}</Text>
          <ChevronDown size={14} color="#718096" style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#16A34A' }]} />
          <Text style={styles.legendText}>Income</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#E2E8F0' }]} />
          <Text style={styles.legendText}>Expense</Text>
        </View>
      </View>

      {/* Bars Container */}
      <View style={styles.chartArea}>
        {data.every((item) => item.income === 0 && item.expense === 0) ? (
          <Text style={styles.emptyText}>No saved transactions for this period</Text>
        ) : data.map((item, index) => {
          const incomeHeight = (item.income / maxVal) * 110;
          const expenseHeight = (item.expense / maxVal) * 110;

          return (
            <View key={index} style={styles.barColumn}>
              <View style={styles.barsGroup}>
                {/* Income Bar */}
                <View
                  style={[
                    styles.bar,
                    {
                      height: item.income > 0 ? Math.max(incomeHeight, 6) : 0,
                      backgroundColor: '#16A34A',
                    },
                  ]}
                />
                {/* Expense Bar */}
                <View
                  style={[
                    styles.bar,
                    {
                      height: item.expense > 0 ? Math.max(expenseHeight, 6) : 0,
                      backgroundColor: '#CBD5E1',
                    },
                  ]}
                />
              </View>
              <Text style={styles.periodColLabel}>{item.period}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#172033',
  },
  periodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  periodText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#718096',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 140,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 4,
  },
  emptyText: {
    color: '#718096',
    fontSize: 13,
    alignSelf: 'center',
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barsGroup: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
    height: 110,
  },
  bar: {
    width: 12,
    borderRadius: 6,
  },
  periodColLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
    marginTop: 8,
  },
});
