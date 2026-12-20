import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadow, spacing } from '../theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  /** Faculty content gets a thin amber top edge; 'primary' keeps the plain card. */
  highlight?: 'primary' | 'accent';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** White surface, 1px zinc border, 12px radius, shadow-sm. */
export function Card({ children, onPress, highlight, style, testID }: CardProps) {
  const body = [styles.card, highlight === 'accent' && styles.accent, style];
  if (onPress) {
    return (
      <Pressable testID={testID} onPress={onPress} style={({ pressed }) => [body, pressed && { backgroundColor: colors.muted }]}>
        {children}
      </Pressable>
    );
  }
  return (
    <View testID={testID} style={body}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  accent: { borderTopWidth: 2, borderTopColor: colors.accent },
});
