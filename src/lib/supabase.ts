import 'react-native-url-polyfill/auto';
import { createClient, processLock } from '@supabase/supabase-js';
import { appStorage } from './appStorage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

let authStorageKey: string | null = null;
let configurationError: string | null = null;

if (!supabaseUrl || !supabasePublishableKey) {
  configurationError =
    'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to the project-root .env file, then restart Expo.';
} else {
  try {
    const projectRef = new URL(supabaseUrl).hostname.split('.')[0];
    const candidateKey = `sb-${projectRef}-auth-token`;
    if (!projectRef || !/^[A-Za-z0-9._-]+$/.test(candidateKey)) {
      configurationError =
        'The Supabase URL cannot produce a valid secure authentication storage key. Check EXPO_PUBLIC_SUPABASE_URL.';
    } else {
      authStorageKey = candidateKey;
    }
  } catch {
    configurationError =
      'EXPO_PUBLIC_SUPABASE_URL is invalid. Set it to your Supabase project URL and restart Expo.';
  }
}

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey && authStorageKey,
);
export const supabaseConfigurationMessage =
  configurationError ??
  'Supabase configuration is invalid. Check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.';

export const supabase =
  isSupabaseConfigured && supabaseUrl && supabasePublishableKey && authStorageKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          storage: appStorage,
          storageKey: authStorageKey,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
          flowType: 'pkce',
          lock: processLock,
        },
      })
    : null;
