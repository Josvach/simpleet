import React, { useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import { C } from './theme';

interface Props extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  containerStyle?: ViewStyle;
  suffix?: string;
  prefix?: string;
  rightAction?: { label: string; onPress: () => void; loading?: boolean };
}

export default function InputField({
  label,
  hint,
  error,
  containerStyle,
  suffix,
  prefix,
  rightAction,
  ...props
}: Props) {
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          {...props}
          style={[styles.input, props.style]}
          placeholderTextColor={C.textMuted}
          selectionColor={C.primary}
          // Prevents iOS auto-zoom (requires 16px+ font size)
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
        {rightAction ? (
          <TouchableOpacity onPress={rightAction.onPress} style={styles.rightBtn}>
            <Text style={styles.rightBtnText}>
              {rightAction.loading ? '...' : rightAction.label}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: {
    color: C.textSec,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.bgInput,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: C.radiusSm,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  inputError: {
    borderColor: C.danger,
    backgroundColor: C.dangerLight,
  },
  prefix: {
    color: C.textMuted,
    fontSize: 15,
    marginRight: 6,
  },
  input: {
    flex: 1,
    color: C.text,
    fontSize: 16,
    paddingVertical: 12,
  },
  suffix: {
    color: C.textMuted,
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  rightBtn: {
    backgroundColor: C.primaryLight,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginLeft: 6,
  },
  rightBtnText: {
    color: C.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  error: {
    color: C.danger,
    fontSize: 12,
    marginTop: 4,
  },
  hint: {
    color: C.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
});
