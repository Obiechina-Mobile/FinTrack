import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { LockKeyhole } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { session, updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);

  const submit = async () => {
    setMessage('');
    if (password.length < 8) {
      setMessage('Use a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('The passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await updatePassword(password);
      setSaved(true);
      setMessage('Your password has been updated.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update your password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Choose a new password for your FinTrack account."
    >
      {!session ? (
        <Text style={styles.error}>
          Open this screen from the secure password reset link sent to your email.
        </Text>
      ) : null}
      {message ? <Text style={saved ? styles.success : styles.error}>{message}</Text> : null}
      <Input
        label="New Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry
        autoCapitalize="none"
        leftIcon={<LockKeyhole size={18} color="#718096" />}
      />
      <Input
        label="Confirm New Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter your password"
        secureTextEntry
        autoCapitalize="none"
      />
      <Button
        title="Update Password"
        size="lg"
        loading={busy}
        disabled={!session || busy || saved || !password || !confirmPassword}
        onPress={submit}
      />
      {saved ? (
        <Button
          title="Continue to FinTrack"
          size="md"
          variant="outline"
          style={styles.continueButton}
          onPress={() => router.replace('/(tabs)')}
        />
      ) : null}
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  error: {
    color: '#DC2626',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  success: {
    color: '#15803D',
    backgroundColor: '#E8F7EE',
    borderRadius: 12,
    fontSize: 13,
    lineHeight: 19,
    padding: 12,
    marginBottom: 12,
  },
  continueButton: {
    marginTop: 12,
  },
});
