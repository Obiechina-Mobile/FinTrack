import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { G, Circle } from 'react-native-svg';
import { SpendingCategorySummary } from '../../types';
import { Shadows } from '../../constants/theme';

interface CategoryDonutChartProps {
  categories: SpendingCategorySummary[];
}

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  categories,
}) => {
  const size = 110;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercentage = 0;

  return (
    <View style={[styles.container, Shadows.card]}>
      <Text style={styles.title}>Spending by Category</Text>

      {categories.length ? (
        <View style={styles.contentRow}>
          <View style={styles.chartWrapper}>
            <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="#F1F5F9"
                  strokeWidth={strokeWidth}
                  fill="none"
                />
                {categories.map((item, index) => {
                  const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
                  const strokeDashoffset = -((accumulatedPercentage / 100) * circumference);
                  accumulatedPercentage += item.percentage;

                  return (
                    <Circle
                      key={index}
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      stroke={item.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="none"
                    />
                  );
                })}
              </G>
            </Svg>
          </View>
          <View style={styles.legendContainer}>
            {categories.map((item, index) => (
              <View key={index} style={styles.legendRow}>
                <View style={styles.legendLeft}>
                  <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                  <Text style={styles.categoryName}>{item.category}</Text>
                </View>
                <Text style={styles.percentageText}>{item.percentage}%</Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No saved expenses this month</Text>
        </View>
      )}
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
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#172033',
    marginBottom: 14,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emptyState: {
    minHeight: 110,
    justifyContent: 'center',
  },
  emptyText: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 110,
    height: 110,
  },
  legendContainer: {
    flex: 1,
    marginLeft: 20,
    justifyContent: 'center',
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  categoryName: {
    fontSize: 13,
    color: '#172033',
    fontWeight: '500',
  },
  percentageText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#718096',
  },
});
