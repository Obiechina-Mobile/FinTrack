import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { Shadows } from '../../constants/theme';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'white' | 'navy' | 'flat' | 'outline';
  className?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'white',
  className = '',
  noPadding = false,
  style,
  ...rest
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'navy':
        return [styles.navyCard, Shadows.navyCard];
      case 'outline':
        return [styles.outlineCard];
      case 'flat':
        return [styles.flatCard];
      case 'white':
      default:
        return [styles.whiteCard, Shadows.card];
    }
  };

  return (
    <View
      className={`rounded-2xl ${noPadding ? '' : 'p-4'} ${className}`}
      style={[getVariantStyles(), style]}
      {...rest}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  whiteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  navyCard: {
    backgroundColor: '#14243A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  flatCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
  },
  outlineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
});
