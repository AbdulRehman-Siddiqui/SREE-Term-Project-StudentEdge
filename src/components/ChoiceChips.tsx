import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';

export interface Choice<T extends string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}

/** Wrapping row of selectable chips, used instead of native date/time pickers. */
export function ChoiceChips<T extends string | number>({
  label,
  choices,
  value,
  onChange,
  error,
  required = true,
}: {
  label: string;
  choices: Choice<T>[];
  value: T | null;
  onChange: (v: T) => void;
  error?: string;
  required?: boolean;
}) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <AppText variant="label">
        {label}
        {required ? <AppText variant="label" color="danger">{' *'}</AppText> : null}
      </AppText>
      <View style={styles.row}>
        {choices.map((c) => {
          const active = c.value === value;
          return (
            <Pressable
              key={String(c.value)}
              accessibilityRole="radio"
              accessibilityLabel={c.label}
              accessibilityState={{ selected: active, disabled: c.disabled }}
              disabled={c.disabled}
              onPress={() => onChange(c.value)}
              style={[styles.chip, active && styles.active, c.disabled && styles.disabled]}
            >
              <AppText variant="label" color={active ? 'textOnPrimary' : 'text'}>
                {c.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {error ? <AppText variant="caption" color="danger">{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  disabled: { opacity: 0.4 },
});
