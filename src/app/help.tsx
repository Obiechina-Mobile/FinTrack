import React, { useState } from 'react';
import { Share, StyleSheet, Text } from 'react-native';
import { Button } from '../components/common/Button';
import { ProfilePage, SettingsCard, SettingsMessage } from '../components/profile/ProfilePage';

export default function HelpScreen() {
  const [message, setMessage] = useState('');

  const shareSupportRequest = async () => {
    setMessage('');
    try {
      await Share.share({
        title: 'FinTrack Support',
        message: 'I need help with FinTrack. Please contact me about my question.',
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to open the share sheet.');
    }
  };

  return (
    <ProfilePage title="Help & Support" subtitle="Get help using FinTrack">
      <SettingsCard>
        {message ? <SettingsMessage error>{message}</SettingsMessage> : null}
        <Text style={styles.heading}>Need help?</Text>
        <Text style={styles.copy}>
          Share a support request with an email or messaging app available on your device.
          FinTrack does not have a support service configured in this project yet.
        </Text>
        <Button title="Share a Support Request" size="lg" onPress={shareSupportRequest} />
      </SettingsCard>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  copy: {
    color: '#718096',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 18,
  },
});
