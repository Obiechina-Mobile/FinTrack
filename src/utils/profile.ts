import type { User } from '@supabase/supabase-js';

function metadataString(user: User | null, key: string) {
  const value = user?.user_metadata?.[key];
  return typeof value === 'string' ? value : '';
}

export function getProfileName(user: User | null) {
  return metadataString(user, 'full_name') || user?.email?.split('@')[0] || 'FinTrack User';
}

export function getProfileEmail(user: User | null) {
  return user?.email ?? '';
}

export function getProfilePhone(user: User | null) {
  return metadataString(user, 'phone');
}

export function getProfileAvatar(user: User | null) {
  return metadataString(user, 'avatar_url');
}

export function getPreferredCurrency(user: User | null) {
  return metadataString(user, 'currency') || 'NGN';
}
