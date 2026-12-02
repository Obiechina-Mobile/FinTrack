import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { ProfilePage, SettingsCard, SettingsMessage, SettingsNote } from '../components/profile/ProfilePage';
import { useAuth } from '../contexts/AuthContext';

const defaultPreferences = {
  budget_alerts: true,
  goal_updates: true,
  transaction_updates: true,
};

const options: { key: keyof typeof defaultPreferences; title: string; detail: string }[] = [
  { key: 'budget_alerts', title: 'Budget Alerts', detail: 'Reminders when a budget is close to its limit' },
  { key: 'goal_updates', title: 'Goal Updates', detail: 'Progress reminders for your savings goals' },
  { key: 'transaction_updates', title: 'Transaction Updates', detail: 'Confirmation and activity preferences' },
];

export default function NotificationsScreen() {
  const { user, isPreview, previewProfile, updatePreferences } = useAuth();
  const stored = isPreview
    ? previewProfile.notificationPreferences
    : user?.user_metadata?.notification_preferences;
  const [preferences, setPreferences] = useState({
    ...defaultPreferences,
    ...(stored && typeof stored === 'object' ? stored : {}),
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const saved = isPreview
      ? previewProfile.notificationPreferences
      : user?.user_metadata?.notification_preferences;
    setPreferences({
      ...defaultPreferences,
      ...(saved && typeof saved === 'object' ? saved : {}),
    });
  }, [isPreview, previewProfile.notificationPreferences, user]);

  const toggle = async (key: keyof typeof defaultPreferences, value: boolean) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    setMessage('');
    setError(false);
    try {
      await updatePreferences({ notification_preferences: next });
      setMessage(
        isPreview
          ? 'Preview preferences changed for this session only.'
          : 'Notification preferences saved to your Supabase profile.',
      );
    } catch (saveError) {
      setPreferences(preferences);
      setError(true);
      setMessage(saveError instanceof Error ? saveError.message : 'Unable to save preference.');
    }
  };

  return (
    <ProfilePage title="Notifications" subtitle="Manage your notification preferences">
      <SettingsCard>
        {message ? <SettingsMessage error={error}>{message}</SettingsMessage> : null}
        {options.map((option) => (
          <View key={option.key} style={styles.row}>
            <View style={styles.textColumn}>
              <Text style={styles.title}>{option.title}</Text>
              <Text style={styles.detail}>{option.detail}</Text>
            </View>
            <Switch
              value={Boolean(preferences[option.key])}
              onValueChange={(value) => void toggle(option.key, value)}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={preferences[option.key] ? '#16A34A' : '#F8FAFC'}
            />
          </View>
        ))}
      </SettingsCard>
      <SettingsNote>
        {isPreview
          ? 'Preview preferences are temporary and reset when you exit Preview Mode. Push notification delivery is not configured in this project yet.'
          : 'These preferences are saved to your account. Push notification delivery is not configured in this project yet.'}
      </SettingsNote>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  textColumn: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '600',
  },
  detail: {
    color: '#718096',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
});
