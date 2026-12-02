import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigurationMessage,
} from '../lib/supabase';

interface SignUpResult {
  confirmationRequired: boolean;
}

interface ProfileUpdate {
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string;
}

interface PreviewProfile extends ProfileUpdate {
  currency: string;
  notificationPreferences: Record<string, boolean>;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isPreview: boolean;
  canPreview: boolean;
  previewProfile: PreviewProfile;
  isReady: boolean;
  isConfigured: boolean;
  initializationError: string | null;
  enterPreview: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    fullName: string,
    email: string,
    password: string,
    emailRedirectTo: string,
  ) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string, redirectTo: string) => Promise<void>;
  updateProfile: (profile: ProfileUpdate) => Promise<boolean>;
  updatePassword: (password: string) => Promise<void>;
  updatePreferences: (preferences: Record<string, unknown>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function requireSupabase() {
  if (!supabase) {
    throw new Error(supabaseConfigurationMessage);
  }
  return supabase;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [previewProfile, setPreviewProfile] = useState<PreviewProfile>({
    fullName: 'Ada Okafor',
    email: 'ada.okafor@email.com',
    phone: '',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    currency: 'NGN',
    notificationPreferences: {
      budget_alerts: true,
      goal_updates: true,
      transaction_updates: true,
    },
  });
  const [isReady, setIsReady] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setIsReady(true);
      return;
    }

    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        if (nextSession) setIsPreview(false);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setInitializationError(error.message);
        } else {
          setSession(data.session);
        }
        setIsReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setInitializationError(
          error instanceof Error ? error.message : 'Unable to restore the saved session.',
        );
        setIsReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const enterPreview = useCallback(() => {
    if (!__DEV__) {
      throw new Error('Preview Mode is available only in development builds.');
    }
    if (session) {
      throw new Error('Sign out of the authenticated account before entering Preview Mode.');
    }
    setPreviewProfile({
      fullName: 'Ada Okafor',
      email: 'ada.okafor@email.com',
      phone: '',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      currency: 'NGN',
      notificationPreferences: {
        budget_alerts: true,
        goal_updates: true,
        transaction_updates: true,
      },
    });
    setIsPreview(true);
  }, [session]);

  const signIn = useCallback(async (email: string, password: string) => {
    const client = requireSupabase();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signUp = useCallback(
    async (
      fullName: string,
      email: string,
      password: string,
      emailRedirectTo: string,
    ) => {
      const client = requireSupabase();
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: { full_name: fullName.trim() },
        },
      });
      if (error) throw error;
      return { confirmationRequired: !data.session };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (isPreview) {
      setIsPreview(false);
      return;
    }
    const client = requireSupabase();
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }, [isPreview]);

  const sendPasswordReset = useCallback(async (email: string, redirectTo: string) => {
    const client = requireSupabase();
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(
    async ({ fullName, email, phone, avatarUrl }: ProfileUpdate) => {
      if (isPreview && __DEV__) {
        const emailChangeRequested =
          email.trim().toLowerCase() !== previewProfile.email.trim().toLowerCase();
        setPreviewProfile((current) => ({
          ...current,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          avatarUrl: avatarUrl.trim(),
        }));
        return emailChangeRequested;
      }
      const client = requireSupabase();
      const currentEmail = session?.user.email?.trim().toLowerCase();
      const nextEmail = email.trim().toLowerCase();
      const emailChangeRequested = Boolean(nextEmail && nextEmail !== currentEmail);
      const attributes = {
        data: {
          ...session?.user.user_metadata,
          full_name: fullName.trim(),
          phone: phone.trim(),
          avatar_url: avatarUrl.trim(),
        },
        ...(emailChangeRequested ? { email: nextEmail } : {}),
      };

      const { error } = await client.auth.updateUser(attributes);
      if (error) throw error;
      return emailChangeRequested;
    },
    [isPreview, previewProfile.email, session?.user.email, session?.user.user_metadata],
  );

  const updatePassword = useCallback(async (password: string) => {
    if (isPreview && __DEV__) {
      throw new Error('Password changes require a configured Supabase account and are unavailable in Preview Mode.');
    }
    const client = requireSupabase();
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
  }, [isPreview]);

  const updatePreferences = useCallback(
    async (preferences: Record<string, unknown>) => {
      if (isPreview && __DEV__) {
        setPreviewProfile((current) => ({
          ...current,
          currency:
            typeof preferences.currency === 'string' ? preferences.currency : current.currency,
          notificationPreferences:
            preferences.notification_preferences &&
            typeof preferences.notification_preferences === 'object'
              ? (preferences.notification_preferences as Record<string, boolean>)
              : current.notificationPreferences,
        }));
        return;
      }
      const client = requireSupabase();
      const { error } = await client.auth.updateUser({
        data: {
          ...session?.user.user_metadata,
          ...preferences,
        },
      });
      if (error) throw error;
    },
    [isPreview, session?.user.user_metadata],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isPreview,
      canPreview: __DEV__,
      previewProfile,
      user: session?.user ?? null,
      isReady,
      isConfigured: isSupabaseConfigured,
      initializationError,
      enterPreview,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updateProfile,
      updatePassword,
      updatePreferences,
    }),
    [
      session,
      isPreview,
      previewProfile,
      isReady,
      initializationError,
      enterPreview,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updateProfile,
      updatePassword,
      updatePreferences,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
