import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { ProfilePage, SettingsCard } from '../components/profile/ProfilePage';

export default function PrivacyScreen() {
  return (
    <ProfilePage title="Privacy" subtitle="How FinTrack handles your information">
      <SettingsCard>
        <Text style={styles.heading}>Authentication</Text>
        <Text style={styles.copy}>
          Sign-in credentials and account sessions are handled by Supabase Auth. The app
          stores its refreshable session using the device’s secure storage on iOS and
          Android.
        </Text>
        <Text style={styles.heading}>Financial information</Text>
        <Text style={styles.copy}>
          The current dashboard uses illustrative sample records stored in the application
          source. It is not connected to a bank and does not display real account balances.
        </Text>
        <Text style={styles.heading}>Profile details</Text>
        <Text style={styles.copy}>
          Profile edits and preferences are saved to your Supabase Auth user metadata.
          Financial transactions, budgets and savings goals are not yet stored in a
          Supabase database.
        </Text>
      </SettingsCard>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: '#172033',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 6,
  },
  copy: {
    color: '#718096',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },
});
