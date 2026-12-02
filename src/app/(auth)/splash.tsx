import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FinTrackMark } from '../../components/auth/AuthShell';

export default function WelcomeSplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/(auth)/onboarding');
    }, 1100);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <FinTrackMark light />
        <Text style={styles.tagline}>Track • Plan • Grow</Text>
      </View>
      <View style={styles.bottomWave} />
      <ActivityIndicator style={styles.loading} size="small" color="#00C879" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0E2740',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    alignItems: 'center',
    zIndex: 1,
  },
  tagline: {
    color: '#E2EAF1',
    fontSize: 14,
    marginTop: -25,
    letterSpacing: 0.4,
  },
  bottomWave: {
    position: 'absolute',
    bottom: -62,
    left: -40,
    width: '120%',
    height: 190,
    backgroundColor: '#00B96B',
    borderTopLeftRadius: 160,
    borderTopRightRadius: 110,
    transform: [{ rotate: '-5deg' }],
  },
  loading: {
    position: 'absolute',
    bottom: 80,
  },
});
