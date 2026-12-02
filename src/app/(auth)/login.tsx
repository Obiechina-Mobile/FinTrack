import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const {
    session,
    isConfigured,
    canPreview,
    initializationError,
    enterPreview,
    signIn,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (session) router.replace('/(tabs)');
  }, [router, session]);

  const submit = async () => {
    setMessage('');
    if (!isConfigured) {
      setMessage('Sign-in is temporarily unavailable. Please try again later.');
      return;
    }
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const explorePreview = () => {
    try {
      enterPreview();
      router.replace('/(tabs)');
    } catch (previewError) {
      setMessage(
        previewError instanceof Error ? previewError.message : 'Unable to enter Preview Mode.',
      );
    }
  };

  return (
    <AuthShell
      title="Welcome Back!"
      subtitle="Sign in to continue your financial journey."
    >
      {initializationError ? (
        <Text style={styles.error}>{initializationError}</Text>
      ) : null}
      {message ? <Text style={styles.error}>{message}</Text> : null}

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
        placeholder="Enter your password"
        secureTextEntry={!passwordVisible}
        autoCapitalize="none"
        autoComplete="current-password"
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

      <TouchableOpacity
        style={styles.forgotButton}
        activeOpacity={0.7}
        onPress={() => router.push('/(auth)/forgot-password')}
      >
        <Text style={styles.forgotText}>Forgot Password?</Text>
      </TouchableOpacity>

      <Button
        title="Log In"
        size="lg"
        loading={busy}
        disabled={busy || !email.trim() || !password}
        onPress={submit}
      />
      {canPreview && (
        <>
          <View style={styles.spacer} />
          <Button
            title="Explore FinTrack (Preview)"
            size="lg"
            variant="secondary"
            onPress={explorePreview}
          />
          <Text style={styles.previewNote}>
            Development preview with sample data. Changes are temporary and no account is created.
          </Text>
        </>
      )}
      <View style={styles.spacer} />
      <Button
        title="Create Account"
        size="lg"
        variant="outline"
        onPress={() => router.push('/(auth)/sign-up')}
      />
      <Text style={styles.securityNote}>
        Your account is authenticated by Supabase. FinTrack never stores your password.
      </Text>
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
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -7,
    marginBottom: 20,
    paddingVertical: 6,
  },
  forgotText: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: '600',
  },
  spacer: {
    height: 12,
  },
  securityNote: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 18,
  },
  previewNote: {
    color: '#718096',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 10,
  },
});
