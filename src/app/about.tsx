import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { FinTrackMark } from '../components/auth/AuthShell';
import { ProfilePage, SettingsCard } from '../components/profile/ProfilePage';

export default function AboutScreen() {
  return (
    <ProfilePage title="About FinTrack">
      <SettingsCard>
        <View style={styles.brand}>
          <FinTrackMark />
        </View>
        <Text style={styles.copy}>Track • Plan • Grow</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
        <Text style={styles.note}>
          FinTrack is a personal finance tracking interface. The financial dashboard
          currently displays sample data and is not connected to financial institutions.
        </Text>
      </SettingsCard>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  brand: {
    marginTop: 18,
    marginBottom: -16,
  },
  copy: {
    color: '#14243A',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  version: {
    color: '#718096',
    textAlign: 'center',
    marginTop: 8,
  },
  note: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 18,
    marginBottom: 18,
  },
});
