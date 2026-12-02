import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'navy';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'success',
  icon,
  size = 'md',
}) => {
  const getContainerStyle = () => {
    switch (variant) {
      case 'danger':
        return styles.dangerContainer;
      case 'warning':
        return styles.warningContainer;
      case 'info':
        return styles.infoContainer;
      case 'navy':
        return styles.navyContainer;
      case 'neutral':
        return styles.neutralContainer;
      case 'success':
      default:
        return styles.successContainer;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'danger':
        return styles.dangerText;
      case 'warning':
        return styles.warningText;
      case 'info':
        return styles.infoText;
      case 'navy':
        return styles.navyText;
      case 'neutral':
        return styles.neutralText;
      case 'success':
      default:
        return styles.successText;
    }
  };

  return (
    <View
      style={[
        styles.base,
        getContainerStyle(),
        size === 'sm' ? styles.sizeSm : styles.sizeMd,
      ]}
    >
      {icon && <View style={styles.iconMargin}>{icon}</View>}
      <Text style={[styles.textBase, getTextStyle(), size === 'sm' ? styles.textSm : styles.textMd]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 20,
  },
  sizeSm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  sizeMd: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  successContainer: {
    backgroundColor: '#E8F7EE',
  },
  dangerContainer: {
    backgroundColor: '#FEE2E2',
  },
  warningContainer: {
    backgroundColor: '#FEF3C7',
  },
  infoContainer: {
    backgroundColor: '#EFF6FF',
  },
  navyContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  neutralContainer: {
    backgroundColor: '#F1F5F9',
  },
  textBase: {
    fontWeight: '600',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 12,
  },
  successText: {
    color: '#16A34A',
  },
  dangerText: {
    color: '#DC2626',
  },
  warningText: {
    color: '#D97706',
  },
  infoText: {
    color: '#2563EB',
  },
  navyText: {
    color: '#FFFFFF',
  },
  neutralText: {
    color: '#64748B',
  },
  iconMargin: {
    marginRight: 4,
  },
});
