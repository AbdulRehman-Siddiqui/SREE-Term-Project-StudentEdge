import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadow, spacing } from '../theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  /** Coloured strip on the left edge, e.g. accent for faculty content. */
  highlight?: 'primary' | 'accent';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Card({ children, onPress, highlight, style, testID }: CardProps) {
  const body = [
    styles.card,
    highlight && { borderLeftWidth: 4, borderLeftColor: highlight === 'accent' ? colors.accent : colors.primary },
    style,
  ];
  if (onPress) {
    return (
      <Pressable testID={testID} onPress={onPress} style={({ pressed }) => [body, pressed && { opacity: 0.9 }]}>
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
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
});
