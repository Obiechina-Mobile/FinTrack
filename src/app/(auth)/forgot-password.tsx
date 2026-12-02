import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { isConfigured, sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async () => {
    setMessage('');
    if (!isConfigured) {
      setMessage('Password reset is temporarily unavailable. Please try again later.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordReset(
        email.trim(),
        Linking.createURL('auth/callback', {
          queryParams: { next: 'reset-password' },
        }),
      );
      setSent(true);
      setMessage('If an account exists for that address, Supabase has sent a password reset link.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to send the reset email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Forgot Password?"
      subtitle="Enter your account email and we’ll send you a secure password reset link."
    >
      {message ? (
        <Text style={sent ? styles.success : styles.error}>{message}</Text>
      ) : null}
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        leftIcon={<Mail size={18} color="#718096" />}
      />
      <Button
        title={busy ? 'Sending...' : 'Send Reset Link'}
        size="lg"
        loading={busy}
        disabled={busy || !email.trim() || sent}
        onPress={submit}
      />
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace('/(auth)/login')}
        activeOpacity={0.7}
      >
        <Text style={styles.backText}>Back to Log In</Text>
      </TouchableOpacity>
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
  backButton: {
    alignItems: 'center',
    marginTop: 18,
    padding: 8,
  },
  backText: {
    color: '#15803D',
    fontSize: 14,
    fontWeight: '600',
  },
});
