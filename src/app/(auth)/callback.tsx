import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { code, next } = useLocalSearchParams<{ code?: string; next?: string }>();
  const { isConfigured } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isConfigured || !supabase) {
      setError('This account service is temporarily unavailable. Please try again later.');
      return;
    }

    if (typeof code !== 'string' || !code) {
      setError('This email link is incomplete or has expired. Request a new link and try again.');
      return;
    }

    let active = true;
    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error: exchangeError }) => {
        if (!active) return;
        if (exchangeError) {
          setError(exchangeError.message);
          return;
        }
        router.replace(next === 'reset-password' ? '/(auth)/reset-password' : '/(tabs)');
      })
      .catch((exchangeError: unknown) => {
        if (active) {
          setError(
            exchangeError instanceof Error
              ? exchangeError.message
              : 'Unable to verify this email link.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, [code, isConfigured, next, router]);

  return (
    <View style={styles.container}>
      {error ? (
        <>
          <Text style={styles.title}>Could not verify link</Text>
          <Text style={styles.error}>{error}</Text>
        </>
      ) : (
        <>
          <ActivityIndicator color="#16A34A" />
          <Text style={styles.message}>Verifying your secure link...</Text>
        </>
      )}
    </View>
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
  title: {
    color: '#14243A',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    color: '#718096',
    marginTop: 16,
  },
  error: {
    color: '#DC2626',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 10,
  },
});
