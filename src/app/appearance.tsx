import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Check } from 'lucide-react-native';
import { ProfilePage, SettingsCard, SettingsNote } from '../components/profile/ProfilePage';

export default function AppearanceScreen() {
  return (
    <ProfilePage title="Appearance" subtitle="FinTrack display">
      <SettingsCard>
        <View style={styles.row}>
          <View style={styles.swatch} />
          <View style={styles.text}>
            <Text style={styles.title}>Light appearance</Text>
            <Text style={styles.detail}>The original FinTrack design theme</Text>
          </View>
          <Check size={20} color="#16A34A" />
        </View>
      </SettingsCard>
      <SettingsNote>
        The supplied design currently includes the light theme only. A dark theme is not
        available, so this setting does not claim to change the app’s appearance.
      </SettingsNote>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
  },
  swatch: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F7F9FC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 12,
  },
  text: {
    flex: 1,
  },
  title: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '600',
  },
  detail: {
    color: '#718096',
    fontSize: 12,
    marginTop: 3,
  },
});
