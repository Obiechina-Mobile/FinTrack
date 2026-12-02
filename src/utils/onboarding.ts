import { Platform } from 'react-native';
import { appStorage } from '../lib/appStorage';

const ONBOARDING_KEY = 'fintrack_onboarding_complete';
const LEGACY_WEB_ONBOARDING_KEY = 'fintrack:onboarding-complete';

export async function hasCompletedOnboarding() {
  const completed = await appStorage.getItem(ONBOARDING_KEY);
  if (completed !== null) return completed === 'true';

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const legacyValue = window.localStorage.getItem(LEGACY_WEB_ONBOARDING_KEY);
    if (legacyValue === 'true') {
      await appStorage.setItem(ONBOARDING_KEY, legacyValue);
      window.localStorage.removeItem(LEGACY_WEB_ONBOARDING_KEY);
      return true;
    }
  }

  return false;
}

export async function completeOnboarding() {
  await appStorage.setItem(ONBOARDING_KEY, 'true');
}
