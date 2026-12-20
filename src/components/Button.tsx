import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadow, sizes, spacing, typography } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const palette: Record<ButtonVariant, { bg: string; fg: keyof typeof colors; border: string }> = {
  primary: { bg: colors.primary, fg: 'textOnPrimary', border: colors.primary },
  secondary: { bg: colors.surface, fg: 'text', border: colors.border }, // shadcn 'outline'
  accent: { bg: colors.accent, fg: 'text', border: colors.accent },
  danger: { bg: colors.danger, fg: 'textOnPrimary', border: colors.danger }, // shadcn 'destructive'
  ghost: { bg: 'transparent', fg: 'text', border: 'transparent' },
};

/** 48px high, 12px radius button. */
export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, testID }: ButtonProps) {
  const p = palette[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      accessibilityLabel={title}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: pressed && variant === 'ghost' ? colors.muted : p.bg, borderColor: p.border, opacity: inactive ? 0.5 : pressed ? 0.9 : 1 },
        variant !== 'ghost' && shadow,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[p.fg]} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={16} color={p.fg} /> : null}
          <AppText variant="button" color={p.fg} style={typography.button}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: sizes.buttonHeight,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
