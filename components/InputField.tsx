import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { C } from './theme';

interface Props extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  containerStyle?: ViewStyle;
  suffix?: string;
}

export default function InputField({
  label,
  hint,
  error,
  containerStyle,
  suffix,
  ...props
}: Props) {
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        <TextInput
          {...props}
          style={[styles.input, props.style]}
          placeholderTextColor={C.textMuted}
          selectionColor={C.primary[0]}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 14,
  },
  label: {
    color: C.textSec,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: C.radiusSm,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  inputError: {
    borderColor: C.danger[0],
  },
  input: {
    flex: 1,
    color: C.text,
    fontSize: 15,
    paddingVertical: 10,
  },
  suffix: {
    color: C.textMuted,
    fontSize: 14,
    marginLeft: 6,
  },
  error: {
    color: C.danger[0],
    fontSize: 11,
    marginTop: 4,
  },
  hint: {
    color: C.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
});
