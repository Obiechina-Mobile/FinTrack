import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

export function FinTrackMark({ light = false }: { light?: boolean }) {
  return (
    <View style={styles.brand}>
      <View style={styles.markBars}>
        <View style={[styles.markBar, styles.markBarSmall]} />
        <View style={[styles.markBar, styles.markBarMedium]} />
        <View style={[styles.markBar, styles.markBarLarge]} />
      </View>
      <Text style={[styles.brandText, light && styles.brandTextLight]}>FinTrack</Text>
    </View>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FinTrackMark />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.form}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingTop: 32,
    paddingBottom: 36,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 34,
  },
  markBars: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
    marginBottom: 6,
  },
  markBar: {
    width: 10,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: '#16A34A',
    transform: [{ skewY: '-24deg' }],
  },
  markBarSmall: {
    height: 13,
  },
  markBarMedium: {
    height: 23,
  },
  markBarLarge: {
    height: 33,
  },
  brandText: {
    color: '#14243A',
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -1,
  },
  brandTextLight: {
    color: '#FFFFFF',
  },
  title: {
    color: '#14243A',
    fontSize: 27,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#718096',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 26,
  },
  form: {
    width: '100%',
  },
});
