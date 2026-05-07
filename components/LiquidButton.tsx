import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { C } from './theme';

interface Props {
  label: string;
  onPress: () => void;
  color?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'filled' | 'outline' | 'ghost' | 'danger';
  icon?: React.ReactNode;
}

export default function LiquidButton({
  label,
  onPress,
  color,
  style,
  textStyle,
  disabled,
  loading,
  size = 'md',
  variant = 'filled',
  icon,
}: Props) {
  const height = size === 'sm' ? 38 : size === 'lg' ? 54 : 48;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;

  const primaryColor = color ?? C.primary;

  async function handlePress() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }

  if (variant === 'danger') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled || loading}
        style={[styles.filled, { height, backgroundColor: C.danger }, style]}
        activeOpacity={0.8}
      >
        {icon}
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={[styles.filledText, { fontSize }, textStyle]}>{label}</Text>}
      </TouchableOpacity>
    );
  }

  if (variant === 'outline') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled || loading}
        style={[styles.outline, { height, borderColor: primaryColor }, style]}
        activeOpacity={0.7}
      >
        {icon}
        <Text style={[styles.outlineText, { color: primaryColor, fontSize }, textStyle]}>
          {loading ? '...' : label}
        </Text>
      </TouchableOpacity>
    );
  }

  if (variant === 'ghost') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled || loading}
        style={[styles.ghost, { height }, style]}
        activeOpacity={0.6}
      >
        {icon}
        <Text style={[styles.ghostText, { color: primaryColor, fontSize }, textStyle]}>
          {loading ? '...' : label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        styles.filled,
        { height, backgroundColor: disabled ? C.textMuted : primaryColor },
        style,
      ]}
    >
      {icon}
      {loading
        ? <ActivityIndicator color="#fff" />
        : <Text style={[styles.filledText, { fontSize }, textStyle]}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  filled: {
    borderRadius: C.radius,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
  },
  filledText: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  outline: {
    borderWidth: 1.5,
    borderRadius: C.radius,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
  },
  outlineText: {
    fontWeight: '600',
  },
  ghost: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
  },
  ghostText: {
    fontWeight: '600',
  },
});
