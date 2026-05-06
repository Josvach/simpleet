import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { C } from './theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
}

export default function GlassCard({ children, style, noPadding }: Props) {
  return (
    <View style={[styles.card, noPadding && styles.noPad, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderRadius: C.radius,
    padding: 16,
  },
  noPad: {
    padding: 0,
  },
});
