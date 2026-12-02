import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Eye, EyeOff, TrendingUp } from 'lucide-react-native';
import { formatCurrency } from '../../utils/formatters';
import { Shadows } from '../../constants/theme';

interface BalanceCardProps {
  balance: number;
  percentageChange?: string;
  currencySymbol?: string;
  onHideToggle?: (hidden: boolean) => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  percentageChange = '+12% vs last month',
  currencySymbol = '₦',
  onHideToggle,
}) => {
  const [isHidden, setIsHidden] = useState(false);

  const toggleHide = () => {
    const next = !isHidden;
    setIsHidden(next);
    if (onHideToggle) onHideToggle(next);
  };

  return (
    <View style={[styles.container, Shadows.navyCard]}>
      {/* Decorative Wave Background */}
      <View style={styles.chartWrapper} pointerEvents="none">
        <Svg width="100%" height="100" viewBox="0 0 300 80" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#16A34A" stopOpacity="0.4" />
              <Stop offset="100%" stopColor="#16A34A" stopOpacity="0.0" />
            </LinearGradient>
          </Defs>
          <Path
            d="M0,60 C60,40 100,70 160,35 C220,5 260,30 300,10 L300,80 L0,80 Z"
            fill="url(#waveGradient)"
          />
          <Path
            d="M0,60 C60,40 100,70 160,35 C220,5 260,30 300,10"
            fill="none"
            stroke="#22C55E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </Svg>
      </View>

      {/* Card Header */}
      <View style={styles.headerRow}>
        <Text style={styles.label}>Total Balance</Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={toggleHide}
          style={styles.eyeButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {isHidden ? (
            <EyeOff size={18} color="rgba(255, 255, 255, 0.7)" />
          ) : (
            <Eye size={18} color="rgba(255, 255, 255, 0.7)" />
          )}
        </TouchableOpacity>
      </View>

      {/* Balance Amount */}
      <View style={styles.balanceRow}>
        <Text style={styles.balanceText}>
          {isHidden
            ? '••••••••••'
            : `${balance < 0 ? '-' : ''}${formatCurrency(balance, currencySymbol)}`}
        </Text>
      </View>

      {/* Percentage Pill */}
      <View style={styles.badgeRow}>
        <View style={styles.badge}>
          <TrendingUp size={13} color="#22C55E" style={{ marginRight: 4 }} />
          <Text style={styles.badgeText}>{percentageChange}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#14243A',
    borderRadius: 24,
    padding: 22,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  chartWrapper: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: '65%',
    height: 80,
    opacity: 0.9,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '500',
  },
  eyeButton: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  balanceRow: {
    marginVertical: 4,
  },
  balanceText: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  badgeRow: {
    marginTop: 10,
    flexDirection: 'row',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22, 163, 74, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  badgeText: {
    fontSize: 12,
    color: '#4ADE80',
    fontWeight: '600',
  },
});
