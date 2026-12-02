import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';

export default function SignUpScreen() {
  const router = useRouter();
  const { session, isConfigured, signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (session) router.replace('/(tabs)');
  }, [router, session]);

  const submit = async () => {
    setMessage('');
    if (!isConfigured) {
      setMessage('Account creation is temporarily unavailable. Please try again later.');
      return;
    }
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
      const result = await signUp(
        fullName,
        email.trim(),
        password,
        Linking.createURL('auth/callback'),
      );
      if (result.confirmationRequired) {
        setSuccess(true);
        setMessage('Account created. Check your email and confirm your address to continue.');
      } else {
        router.replace('/(tabs)');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to create your account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Start building better money habits with FinTrack."
    >
      {message ? (
        <Text style={success ? styles.success : styles.error}>{message}</Text>
      ) : null}

      <Input
        label="Full Name"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Your name"
        autoComplete="name"
        leftIcon={<UserRound size={18} color="#718096" />}
      />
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
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry={!passwordVisible}
        autoCapitalize="none"
        autoComplete="new-password"
        leftIcon={<LockKeyhole size={18} color="#718096" />}
        rightIcon={
          passwordVisible ? (
            <EyeOff size={18} color="#718096" />
          ) : (
            <Eye size={18} color="#718096" />
          )
        }
        onRightIconPress={() => setPasswordVisible((visible) => !visible)}
      />
      <Input
        label="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Re-enter your password"
        secureTextEntry={!passwordVisible}
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <Button
        title="Create Account"
        size="lg"
        loading={busy}
        disabled={busy || !fullName.trim() || !email.trim() || !password || !confirmPassword}
        onPress={submit}
      />
      <TouchableOpacity
        style={styles.backToLogin}
        onPress={() => router.replace('/(auth)/login')}
        activeOpacity={0.7}
      >
        <Text style={styles.backText}>
          Already have an account? <Text style={styles.backEmphasis}>Log In</Text>
        </Text>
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
  backToLogin: {
    alignItems: 'center',
    marginTop: 20,
    padding: 8,
  },
  backText: {
    color: '#718096',
    fontSize: 13,
  },
  backEmphasis: {
    color: '#15803D',
    fontWeight: '700',
  },
});
