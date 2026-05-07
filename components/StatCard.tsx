import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { C } from './theme';

interface Props {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  style?: ViewStyle;
}

export default function StatCard({ label, value, sub, accent = C.primary, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.bgCard,
    borderRadius: C.radius,
    padding: 16,
    flex: 1,
    ...C.shadow,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 8,
    marginBottom: 10,
    opacity: 0.15,
  },
  label: {
    color: C.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sub: {
    color: C.textMuted,
    fontSize: 12,
    marginTop: 3,
  },
});
