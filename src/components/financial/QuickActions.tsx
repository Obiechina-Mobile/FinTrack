import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus, Send, PieChart, ShieldCheck } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface QuickActionsProps {
  onAddPress: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onAddPress }) => {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.actionBtn}
        onPress={onAddPress}
      >
        <View style={[styles.iconCircle, { backgroundColor: '#E8F7EE' }]}>
          <Plus size={20} color="#16A34A" strokeWidth={2.5} />
        </View>
        <Text style={styles.actionLabel}>Add</Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.actionBtn}
        onPress={() => router.push('/(tabs)/transactions')}
      >
        <View style={[styles.iconCircle, { backgroundColor: '#EFF6FF' }]}>
          <Send size={18} color="#2563EB" strokeWidth={2} />
        </View>
        <Text style={styles.actionLabel}>Send</Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.actionBtn}
        onPress={() => router.push('/(tabs)/budgets')}
      >
        <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
          <PieChart size={18} color="#D97706" strokeWidth={2} />
        </View>
        <Text style={styles.actionLabel}>Budget</Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.actionBtn}
        onPress={() => router.push('/(tabs)/goals')}
      >
        <View style={[styles.iconCircle, { backgroundColor: '#F3E8FF' }]}>
          <ShieldCheck size={18} color="#7C3AED" strokeWidth={2} />
        </View>
        <Text style={styles.actionLabel}>Goals</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 14,
    paddingHorizontal: 8,
  },
  actionBtn: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#172033',
  },
});
