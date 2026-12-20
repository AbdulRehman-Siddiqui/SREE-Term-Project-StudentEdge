import { forwardRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { colors, radius, sizes, spacing, typography } from '../theme';
import { AppText } from './AppText';

export interface InputProps extends TextInputProps {
  label: string;
  error?: string | null;
  helper?: string;
  required?: boolean;
}

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Input(
  { label, error, helper, required, multiline, style, onFocus, onBlur, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.borderStrong;
  return (
    <View style={styles.wrap}>
      <AppText variant="label" color="text">
        {label}
        {required ? <AppText variant="label" color="danger">{' *'}</AppText> : null}
      </AppText>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, multiline && styles.multiline, { borderColor }, focused && !error && styles.ring, style]}
        {...rest}
      />
      {error ? (
        <AppText variant="caption" color="danger">{error}</AppText>
      ) : helper ? (
        <AppText variant="caption" color="textMuted">{helper}</AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm - 2 },
  input: {
    ...typography.body,
    color: colors.text,
    minHeight: sizes.inputHeight,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  // Approximates the shadcn focus ring.
  ring: { shadowColor: colors.primary, shadowOpacity: 0.25, shadowRadius: 0, shadowOffset: { width: 0, height: 0 }, borderWidth: 2 },
  multiline: { minHeight: 110, paddingTop: spacing.md, textAlignVertical: 'top' },
});
