import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { ProfilePage, SettingsCard, SettingsMessage, SettingsNote } from '../components/profile/ProfilePage';
import { useAuth } from '../contexts/AuthContext';
import { getPreferredCurrency } from '../utils/profile';

const currencies = [
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
];

export default function CurrencySettingsScreen() {
  const { user, isPreview, previewProfile, updatePreferences } = useAuth();
  const currentCurrency = isPreview ? previewProfile.currency : getPreferredCurrency(user);
  const [selected, setSelected] = useState(currentCurrency);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async (code: string) => {
    const previous = currentCurrency;
    setSelected(code);
    setMessage('');
    setError(false);
    setBusy(true);
    try {
      await updatePreferences({ currency: code });
      setMessage(
        isPreview
          ? 'Preview preference changed for this session only.'
          : 'Preferred currency saved to your Supabase profile.',
      );
    } catch (saveError) {
      setSelected(previous);
      setError(true);
      setMessage(saveError instanceof Error ? saveError.message : 'Unable to save currency.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProfilePage title="Currency" subtitle="Choose your preferred currency">
      <SettingsCard>
        {message ? <SettingsMessage error={error}>{message}</SettingsMessage> : null}
        {currencies.map((currency) => {
          const active = selected === currency.code;
          return (
            <TouchableOpacity
              key={currency.code}
              style={styles.row}
              disabled={busy}
              onPress={() => void save(currency.code)}
              activeOpacity={0.7}
            >
              <View style={styles.currencyMark}>
                <Text style={styles.symbol}>{currency.symbol}</Text>
              </View>
              <View style={styles.currencyInfo}>
                <Text style={styles.currencyName}>{currency.name}</Text>
                <Text style={styles.currencyCode}>{currency.code}</Text>
              </View>
              {active ? <Check size={20} color="#16A34A" /> : null}
            </TouchableOpacity>
          );
        })}
      </SettingsCard>
      <SettingsNote>
        This saves a display preference only. It does not convert your saved financial amounts
        using exchange rates.
      </SettingsNote>
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  currencyMark: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#E8F7EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  symbol: {
    fontSize: 19,
    color: '#15803D',
    fontWeight: '700',
  },
  currencyInfo: {
    flex: 1,
  },
  currencyName: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '600',
  },
  currencyCode: {
    color: '#718096',
    fontSize: 12,
    marginTop: 2,
  },
});
