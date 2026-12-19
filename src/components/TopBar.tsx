import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, sizes, spacing } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface TopBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  /** Faculty screens show an amber accent line. */
  accent?: boolean;
}

export function TopBar({ title, subtitle, onBack, right, accent }: TopBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top }, accent && styles.accent]}>
      <View style={styles.bar}>
        {onBack ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={styles.icon} hitSlop={8}>
            <Icon name="arrow-back" color="textOnPrimary" />
          </Pressable>
        ) : null}
        <View style={styles.titles}>
          <AppText variant="heading" color="textOnPrimary" numberOfLines={1} accessibilityRole="header">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" color="primaryLight" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {right ? <View style={styles.right}>{right}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.primary },
  accent: { borderBottomWidth: 3, borderBottomColor: colors.accent },
  bar: {
    minHeight: sizes.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  icon: { width: sizes.iconButton, height: sizes.iconButton, alignItems: 'center', justifyContent: 'center', marginLeft: -spacing.sm },
  titles: { flex: 1, paddingVertical: spacing.sm },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
