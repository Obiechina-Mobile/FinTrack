import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import {
  User,
  Globe,
  Bell,
  Shield,
  Moon,
  Info,
  ChevronRight,
  LogOut,
  LifeBuoy,
  LockKeyhole,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { getPreferredCurrency, getProfileAvatar, getProfileEmail, getProfileName } from '../../utils/profile';
import { Shadows } from '../../constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isPreview, previewProfile, signOut } = useAuth();

  const confirmSignOut = () => {
    Alert.alert(
      isPreview ? 'Exit Preview Mode' : 'Sign Out',
      isPreview
        ? 'Return to Login? Preview changes will be discarded.'
        : 'Are you sure you want to sign out?',
      [
      { text: 'Cancel', style: 'cancel' },
      {
        text: isPreview ? 'Exit Preview' : 'Sign Out',
        style: 'destructive',
        onPress: () => {
          void signOutAndReturn();
        },
      },
      ],
    );
  };

  const signOutAndReturn = async () => {
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (error) {
      Alert.alert(
        'Could not sign out',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const name = isPreview ? previewProfile.fullName : getProfileName(user);
  const email = isPreview ? previewProfile.email : getProfileEmail(user);
  const avatarUrl = isPreview ? previewProfile.avatarUrl : getProfileAvatar(user);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>Profile & Settings</Text>

        <View style={[styles.profileCard, Shadows.card]}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <User size={34} color="#16A34A" />
            </View>
          )}
          <Text style={styles.userName}>{name}</Text>
          <Text style={styles.userEmail}>{email}</Text>
          {isPreview ? <Text style={styles.previewLabel}>DEVELOPMENT PREVIEW · sample profile</Text> : null}
        </View>

        <View style={[styles.menuCard, Shadows.card]}>
          <ProfileMenuItem
            icon={<User size={18} color="#2563EB" />}
            iconBackground="#EFF6FF"
            title="Edit Profile"
            onPress={() => router.push('/edit-profile')}
          />
          <ProfileMenuItem
            icon={<Globe size={18} color="#16A34A" />}
            iconBackground="#E8F7EE"
            title="Currency"
            value={isPreview ? previewProfile.currency : getPreferredCurrency(user)}
            onPress={() => router.push('/currency-settings')}
          />
          <ProfileMenuItem
            icon={<Bell size={18} color="#D97706" />}
            iconBackground="#FEF3C7"
            title="Notifications"
            onPress={() => router.push('/notifications')}
          />
          <ProfileMenuItem
            icon={<Shield size={18} color="#7C3AED" />}
            iconBackground="#F3E8FF"
            title="Security & Biometrics"
            onPress={() => router.push('/security')}
          />
          <ProfileMenuItem
            icon={<Moon size={18} color="#475569" />}
            iconBackground="#F1F5F9"
            title="Appearance"
            onPress={() => router.push('/appearance')}
          />
          <ProfileMenuItem
            icon={<LockKeyhole size={18} color="#2563EB" />}
            iconBackground="#EFF6FF"
            title="Privacy"
            onPress={() => router.push('/privacy')}
          />
          <ProfileMenuItem
            icon={<LifeBuoy size={18} color="#0D9488" />}
            iconBackground="#CCFBF1"
            title="Help & Support"
            onPress={() => router.push('/help')}
          />
          <ProfileMenuItem
            icon={<Info size={18} color="#64748B" />}
            iconBackground="#F1F5F9"
            title="About FinTrack"
            value="v1.0.0"
            onPress={() => router.push('/about')}
            last
          />
        </View>

        <TouchableOpacity
          style={styles.signOutButton}
          activeOpacity={0.8}
          onPress={confirmSignOut}
        >
          <LogOut size={18} color="#DC2626" style={{ marginRight: 8 }} />
          <Text style={styles.signOutText}>
            {isPreview ? 'Exit Preview Mode' : 'Sign Out'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileMenuItem({
  icon,
  iconBackground,
  title,
  value,
  onPress,
  last = false,
}: {
  icon: React.ReactNode;
  iconBackground: string;
  title: string;
  value?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.menuItem, last && styles.lastMenuItem]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.iconCircle, { backgroundColor: iconBackground }]}>{icon}</View>
        <Text style={styles.menuItemText}>{title}</Text>
      </View>
      <View style={styles.menuRightInfo}>
        {value ? <Text style={styles.menuValue}>{value}</Text> : null}
        <ChevronRight size={18} color="#94A3B8" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.4,
    marginBottom: 18,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#E8F7EE',
    marginBottom: 12,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7EE',
  },
  userName: {
    fontSize: 19,
    fontWeight: '700',
    color: '#172033',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#718096',
  },
  previewLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 10,
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.7)',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172033',
  },
  menuRightInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16A34A',
    marginRight: 6,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
});
