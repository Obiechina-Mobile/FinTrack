import React, { useState } from 'react';
import { LockKeyhole } from 'lucide-react-native';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import {
  ProfilePage,
  SettingsCard,
  SettingsMessage,
  SettingsNote,
} from '../components/profile/ProfilePage';
import { useAuth } from '../contexts/AuthContext';

export default function SecurityScreen() {
  const { user, isPreview, signIn, updatePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  const changePassword = async () => {
    setMessage('');
    setError(false);
    if (newPassword.length < 8) {
      setMessage('Use a new password with at least 8 characters.');
      setError(true);
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('The new passwords do not match.');
      setError(true);
      return;
    }
    if (!user?.email || !currentPassword) {
      setMessage('Enter your current password to confirm this change.');
      setError(true);
      return;
    }

    setBusy(true);
    try {
      await signIn(user.email, currentPassword);
      await updatePassword(newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage('Your password has been updated.');
    } catch (saveError) {
      setError(true);
      setMessage(saveError instanceof Error ? saveError.message : 'Unable to update password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProfilePage title="Security" subtitle="Manage your account password">
      <SettingsCard>
        {message ? <SettingsMessage error={error}>{message}</SettingsMessage> : null}
        <Input
          label="Current Password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Enter current password"
          secureTextEntry
          autoCapitalize="none"
          leftIcon={<LockKeyhole size={18} color="#718096" />}
        />
        <Input
          label="New Password"
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
          leftIcon={<LockKeyhole size={18} color="#718096" />}
        />
        <Input
          label="Confirm New Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter new password"
          secureTextEntry
          autoCapitalize="none"
        />
        <Button
          title="Update Password"
          size="lg"
          loading={busy}
          disabled={busy || isPreview}
          onPress={changePassword}
        />
        {isPreview ? (
          <SettingsMessage error>
            Password changes require a configured Supabase account and are unavailable in Preview Mode.
          </SettingsMessage>
        ) : null}
      </SettingsCard>
      <SettingsNote>
        Password changes are handled by Supabase Auth. Biometric app unlock is not enabled
        in this build; no biometric protection is being claimed.
      </SettingsNote>
    </ProfilePage>
  );
}

