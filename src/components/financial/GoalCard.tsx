import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Laptop, Shield, Plane, Target } from 'lucide-react-native';
import { SavingsGoal } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { ProgressBar } from '../common/ProgressBar';
import { Shadows } from '../../constants/theme';

interface GoalCardProps {
  goal: SavingsGoal;
  onPress?: () => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onPress }) => {
  const percentage = Math.min(
    Math.round((goal.savedAmount / goal.targetAmount) * 100),
    100
  );

  const getIcon = () => {
    switch (goal.iconName) {
      case 'laptop':
        return <Laptop size={20} color="#3B82F6" />;
      case 'shield':
        return <Shield size={20} color="#10B981" />;
      case 'plane':
        return <Plane size={20} color="#F59E0B" />;
      default:
        return <Target size={20} color="#16A34A" />;
    }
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
          <View style={[styles.iconBox, { backgroundColor: `${goal.color}15` }]}>
            {getIcon()}
          </View>
          <View>
            <Text style={styles.goalName}>{goal.name}</Text>
            <Text style={styles.amountRatio}>
              {formatCurrency(goal.savedAmount)} / {formatCurrency(goal.targetAmount)}
            </Text>
          </View>
        </View>

        <View style={styles.percentagePill}>
          <Text style={styles.percentageText}>{percentage}%</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <ProgressBar progress={percentage} color="#16A34A" height={8} />
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.targetDateText}>Target: {goal.targetDate}</Text>
        <Text style={styles.remainingText}>
          {formatCurrency(Math.max(goal.targetAmount - goal.savedAmount, 0))} to go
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
  goalName: {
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
    backgroundColor: '#E8F7EE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  percentageText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16A34A',
  },
  progressSection: {
    marginBottom: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  targetDateText: {
    fontSize: 12,
    color: '#718096',
  },
  remainingText: {
    fontSize: 12,
    color: '#16A34A',
    fontWeight: '600',
  },
});
