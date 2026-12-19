import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';

export type ChipTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

const tones: Record<ChipTone, { bg: string; fg: keyof typeof colors }> = {
  neutral: { bg: colors.border, fg: 'textMuted' },
  primary: { bg: colors.primaryLight, fg: 'primary' },
  accent: { bg: colors.accentLight, fg: 'warning' },
  success: { bg: colors.successLight, fg: 'success' },
  warning: { bg: colors.warningLight, fg: 'warning' },
  danger: { bg: colors.dangerLight, fg: 'danger' },
  info: { bg: colors.infoLight, fg: 'info' },
};

export function StatusChip({ label, tone = 'neutral' }: { label: string; tone?: ChipTone }) {
  const t = tones[tone];
  return (
    <View style={[styles.chip, { backgroundColor: t.bg }]} accessibilityLabel={`Status: ${label}`}>
      <AppText variant="label" color={t.fg}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs + 1,
  },
});
