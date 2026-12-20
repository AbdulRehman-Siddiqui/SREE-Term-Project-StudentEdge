import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';
import { AppText } from './AppText';

export type ChipTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

const tones: Record<ChipTone, { bg: string; fg: keyof typeof colors }> = {
  neutral: { bg: colors.muted, fg: 'textMuted' },
  primary: { bg: colors.tintPurple, fg: 'primary' },
  accent: { bg: colors.tintAmber, fg: 'warning' },
  success: { bg: colors.tintMint, fg: 'mint' },
  warning: { bg: colors.tintAmber, fg: 'warning' },
  danger: { bg: colors.tintPink, fg: 'pink' },
  info: { bg: colors.tintBlue, fg: 'info' },
};

export function StatusChip({ label, tone = 'neutral' }: { label: string; tone?: ChipTone }) {
  const t = tones[tone];
  return (
    <View style={[styles.chip, { backgroundColor: t.bg }]} accessibilityLabel={`Status: ${label}`}>
      <AppText variant="caption" color={t.fg} style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.xxs,
  },
  text: { fontFamily: typography.label.fontFamily },
});
