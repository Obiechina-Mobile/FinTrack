import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Plus, Target, TrendingUp } from 'lucide-react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { GoalCard } from '../../components/financial/GoalCard';
import { Button } from '../../components/common/Button';
import { Shadows } from '../../constants/theme';
import { formatCurrency } from '../../utils/formatters';
import { useFinance } from '../../contexts/FinanceContext';

export default function GoalsScreen() {
  const router = useRouter();
  const { goals, isLoading, error, refresh } = useFinance();
  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.savedAmount, 0);
  const overallPercentage = totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0;

  const handleAddGoal = () => router.push('/goal-form');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Screen Header */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>Savings Goals</Text>
          <TouchableOpacity
            style={styles.addBtnSmall}
            activeOpacity={0.8}
            onPress={handleAddGoal}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        {error && (
          <TouchableOpacity style={styles.errorBanner} onPress={() => void refresh()}>
            <Text style={styles.errorText}>{error}</Text>
          </TouchableOpacity>
        )}

        {/* Total Saved Navy Card (Matching Reference Design) */}
        <View style={[styles.navyCard, Shadows.navyCard]}>
          {/* Decorative Wave Graphic */}
          <View style={styles.chartWrapper} pointerEvents="none">
            <Svg width="100%" height="90" viewBox="0 0 300 80" preserveAspectRatio="none">
              <Defs>
                <LinearGradient id="goalWaveGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#16A34A" stopOpacity="0.45" />
                  <Stop offset="100%" stopColor="#16A34A" stopOpacity="0.0" />
                </LinearGradient>
              </Defs>
              <Path
                d="M0,50 C70,20 120,65 180,25 C240,-5 270,35 300,15 L300,80 L0,80 Z"
                fill="url(#goalWaveGrad)"
              />
              <Path
                d="M0,50 C70,20 120,65 180,25 C240,-5 270,35 300,15"
                fill="none"
                stroke="#22C55E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </Svg>
          </View>

          <View style={styles.navyContent}>
            <Text style={styles.navyLabel}>Total Saved</Text>
            <Text style={styles.navyAmount}>{formatCurrency(totalSaved)}</Text>
            <View style={styles.navyBadge}>
              <TrendingUp size={13} color="#4ADE80" style={{ marginRight: 4 }} />
              <Text style={styles.navyBadgeText}>
                {overallPercentage}% of your goals reached
              </Text>
            </View>
          </View>
        </View>

        {/* Goals List Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Goals</Text>
          <Text style={styles.goalCount}>{goals.length} in progress</Text>
        </View>

        {/* Goal Cards */}
        {isLoading ? (
          <View style={styles.emptyState}><ActivityIndicator color="#16A34A" /></View>
        ) : goals.length ? (
          goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onPress={() => router.push({ pathname: '/goal-form', params: { id: goal.id } })}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Target size={28} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No savings goals yet</Text>
            <Text style={styles.emptyText}>Create a goal and record contributions as you save.</Text>
          </View>
        )}

        {/* Add Goal Action Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="+ Add Goal"
            variant="primary"
            size="lg"
            onPress={handleAddGoal}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.4,
  },
  addBtnSmall: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navyCard: {
    backgroundColor: '#14243A',
    borderRadius: 24,
    padding: 22,
    marginBottom: 24,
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
    height: 90,
    opacity: 0.9,
  },
  navyContent: {
    position: 'relative',
    zIndex: 1,
  },
  navyLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '500',
    marginBottom: 6,
  },
  navyAmount: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  navyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(22, 163, 74, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  navyBadgeText: {
    fontSize: 12,
    color: '#4ADE80',
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172033',
  },
  goalCount: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 12,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: '#172033',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
  },
  errorBanner: {
    padding: 12,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
  },
});
