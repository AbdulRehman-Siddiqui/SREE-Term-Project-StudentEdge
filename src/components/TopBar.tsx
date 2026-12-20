import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, sizes, spacing } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface TopBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  /** Faculty screens show an amber accent. */
  accent?: boolean;
}

/**
 * Large bold title on the page background (no bar). Detail screens get a round back
 * button and a smaller centred title. Faculty get an amber dot.
 */
export function TopBar({ title, subtitle, onBack, right, accent }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const dot = accent ? <View style={styles.dot} accessibilityLabel="Faculty" /> : null;

  if (onBack) {
    return (
      <View style={[styles.wrap, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.detail}>
          <RoundButton icon="chevron-back" label="Go back" onPress={onBack} />
          <View style={styles.center}>
            <View style={styles.titleRow}>
              <AppText variant="subheading" numberOfLines={1} accessibilityRole="header">
                {title}
              </AppText>
              {dot}
            </View>
            {subtitle ? (
              <AppText variant="caption" color="textMuted" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          <View style={styles.side}>{right}</View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.main}>
        <View style={styles.titles}>
          <View style={styles.titleRow}>
            <AppText variant="title" numberOfLines={1} accessibilityRole="header" style={styles.shrink}>
              {title}
            </AppText>
            {dot}
          </View>
          {subtitle ? (
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {right ? <View style={styles.right}>{right}</View> : null}
      </View>
    </View>
  );
}

/** Round white icon button with a hairline border, as used in the header. */
export function RoundButton({ icon, label, onPress, dark }: { icon: Parameters<typeof Icon>[0]['name']; label: string; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.round, dark && styles.roundDark, pressed && { opacity: 0.8 }]}
    >
      <Icon name={icon} size={20} color={dark ? 'textOnPrimary' : 'text'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.background, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  main: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: sizes.topBarHeight },
  titles: { flex: 1, gap: spacing.xxs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  shrink: { flexShrink: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  detail: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: sizes.topBarHeight - spacing.sm },
  center: { flex: 1, alignItems: 'center', gap: spacing.xxs },
  side: { minWidth: sizes.iconButton, alignItems: 'flex-end' },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.accent },
  round: {
    width: sizes.iconButton,
    height: sizes.iconButton,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  roundDark: { backgroundColor: colors.ink, borderColor: colors.ink },
});
