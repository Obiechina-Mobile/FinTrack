import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { hasCompletedOnboarding } from '../utils/onboarding';

export default function Index() {
  const { isReady, session, isPreview } = useAuth();
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hasCompletedOnboarding()
      .then(setOnboardingComplete)
      .catch((storageError: unknown) => {
        setError(
          storageError instanceof Error
            ? storageError.message
            : 'Unable to load onboarding progress.',
        );
      });
  }, []);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>FinTrack could not start</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!isReady || onboardingComplete === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color="#16A34A" />
      </View>
    );
  }

  if (session || (isPreview && __DEV__)) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Redirect
      href={onboardingComplete ? '/(auth)/login' : '/(auth)/splash'}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  errorTitle: {
    color: '#14243A',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    marginTop: 8,
  },
});
