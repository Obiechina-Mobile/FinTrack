import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChartNoAxesColumnIncreasing, ShieldCheck, WalletCards } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../components/common/Button';
import { completeOnboarding } from '../../utils/onboarding';

const slides = [
  {
    title: 'Manage Your Money Better',
    description: 'Track your income and expenses with ease.',
    Icon: WalletCards,
  },
  {
    title: 'Set Budgets & Track Spending',
    description: 'Stay on budget and achieve your savings goals.',
    Icon: ChartNoAxesColumnIncreasing,
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState('');
  const activeSlide = slides[activeIndex];
  const Illustration = activeSlide.Icon;

  const finish = async () => {
    try {
      await completeOnboarding();
      router.replace('/(auth)/login');
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to save onboarding progress. Please try again.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.skipButton} onPress={finish} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <View style={styles.illustrationCard}>
          <View style={styles.artHalo}>
            <View style={styles.artCircle}>
              <Illustration size={96} color="#0D8C61" strokeWidth={1.6} />
              {activeIndex === 1 && (
                <View style={styles.checkBadge}>
                  <ShieldCheck size={25} color="#FFFFFF" />
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={styles.title}>{activeSlide.title}</Text>
          <Text style={styles.description}>{activeSlide.description}</Text>
        </View>

        <View style={styles.dots}>
          {slides.map((slide, index) => (
            <View
              key={slide.title}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={activeIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          size="lg"
          onPress={() => {
            if (activeIndex === slides.length - 1) {
              void finish();
            } else {
              setActiveIndex((index) => index + 1);
            }
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 34,
    justifyContent: 'space-between',
  },
  skipButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  skipText: {
    color: '#718096',
    fontSize: 14,
    fontWeight: '600',
  },
  illustrationCard: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 270,
  },
  artHalo: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#E8F7EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artCircle: {
    width: 158,
    height: 158,
    borderRadius: 79,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#14243A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 3,
  },
  checkBadge: {
    position: 'absolute',
    right: 4,
    bottom: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  title: {
    color: '#14243A',
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: '#718096',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 12,
    maxWidth: 300,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    alignSelf: 'center',
    marginVertical: 12,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C9D3DC',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#16A34A',
  },
  error: {
    color: '#DC2626',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 10,
  },
});
