import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Mail, Phone, UserRound, Image } from 'lucide-react-native';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import {
  ProfilePage,
  SettingsCard,
  SettingsMessage,
} from '../components/profile/ProfilePage';
import { useAuth } from '../contexts/AuthContext';
import {
  getProfileAvatar,
  getProfileEmail,
  getProfileName,
  getProfilePhone,
} from '../utils/profile';

export default function EditProfileScreen() {
  const { user, isPreview, previewProfile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(
    isPreview ? previewProfile.fullName : getProfileName(user),
  );
  const [email, setEmail] = useState(isPreview ? previewProfile.email : getProfileEmail(user));
  const [phone, setPhone] = useState(isPreview ? previewProfile.phone : getProfilePhone(user));
  const [avatarUrl, setAvatarUrl] = useState(
    isPreview ? previewProfile.avatarUrl : getProfileAvatar(user),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    setFullName(isPreview ? previewProfile.fullName : getProfileName(user));
    setEmail(isPreview ? previewProfile.email : getProfileEmail(user));
    setPhone(isPreview ? previewProfile.phone : getProfilePhone(user));
    setAvatarUrl(isPreview ? previewProfile.avatarUrl : getProfileAvatar(user));
  }, [isPreview, previewProfile, user]);

  const save = async () => {
    setMessage('');
    setError(false);
    if (!fullName.trim()) {
      setMessage('Enter your name before saving.');
      setError(true);
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setMessage('Enter a valid email address.');
      setError(true);
      return;
    }

    setBusy(true);
    try {
      const emailConfirmationRequired = await updateProfile({
        fullName,
        email,
        phone,
        avatarUrl,
      });
      setMessage(
        isPreview
          ? 'Profile updated for this preview session only; nothing was sent to Supabase.'
          : emailConfirmationRequired
            ? 'Profile saved. Confirm the email change using the link Supabase sent to your new address.'
            : 'Your profile has been saved to your Supabase account.',
      );
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : 'Unable to save profile.');
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProfilePage title="Edit Profile" subtitle="Update your personal information">
      <SettingsCard>
        {message ? <SettingsMessage error={error}>{message}</SettingsMessage> : null}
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
          label="Phone (optional)"
          value={phone}
          onChangeText={setPhone}
          placeholder="+234..."
          keyboardType="phone-pad"
          autoComplete="tel"
          leftIcon={<Phone size={18} color="#718096" />}
        />
        <Input
          label="Avatar image URL (optional)"
          value={avatarUrl}
          onChangeText={setAvatarUrl}
          placeholder="https://..."
          autoCapitalize="none"
          leftIcon={<Image size={18} color="#718096" />}
        />
        <Text style={styles.hint}>
          {isPreview
            ? 'Preview profile edits exist only for this development session.'
            : 'Your name, phone and avatar URL are saved in your Supabase Auth profile. Email changes require confirmation.'}
        </Text>
        <Button
          title="Save Changes"
          size="lg"
          loading={busy}
          disabled={busy}
          onPress={save}
          style={styles.saveButton}
        />
      </SettingsCard>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: '#718096',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 4,
  },
});
