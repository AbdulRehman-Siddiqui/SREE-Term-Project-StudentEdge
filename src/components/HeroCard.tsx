import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing, type ColorName } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface HeroStat {
  label: string;
  value: string;
  icon?: IconName;
}

const TINTS: { bg: ColorName; fg: ColorName }[] = [
  { bg: 'tintPurple', fg: 'primary' },
  { bg: 'tintAmber', fg: 'warning' },
  { bg: 'tintMint', fg: 'mint' },
];

/**
 * Brand-purple greeting card with a big headline number, followed by colourful stat tiles
 * (value first, label muted). Faculty get an amber hero.
 */
export function HeroCard({
  eyebrow,
  title,
  value,
  valueLabel,
  stats,
  accent,
  children,
}: {
  eyebrow?: string;
  title: string;
  value?: string;
  valueLabel?: string;
  stats?: HeroStat[];
  accent?: boolean;
  children?: ReactNode;
}) {
  const fg: ColorName = accent ? 'text' : 'textOnPrimary';
  const muted: ColorName = accent ? 'warning' : 'textOnPrimaryMuted';
  return (
    <View style={styles.wrap}>
      <View style={[styles.hero, accent && styles.heroAccent]}>
        {eyebrow ? (
          <View style={styles.eyebrow}>
            <View style={[styles.dot, { backgroundColor: accent ? colors.text : colors.accent }]} />
            <AppText variant="label" color={muted}>
              {eyebrow}
            </AppText>
          </View>
        ) : null}
        <AppText variant="title" color={fg}>
          {title}
        </AppText>
        {value ? (
          <View style={styles.valueRow}>
            <AppText variant="display" color={fg}>
              {value}
            </AppText>
            {valueLabel ? (
              <AppText variant="bodyMedium" color={muted} style={styles.valueLabel}>
                {valueLabel}
              </AppText>
            ) : null}
          </View>
        ) : null}
        {children}
      </View>
      {stats?.length ? (
        <View style={styles.stats}>
          {stats.map((s, i) => {
            const t = TINTS[i % TINTS.length];
            return (
              <View key={s.label} style={[styles.stat, { backgroundColor: colors[t.bg] }]}>
                {s.icon ? (
                  <View style={styles.statIcon}>
                    <Icon name={s.icon} size={16} color={t.fg} />
                  </View>
                ) : null}
                <AppText variant="title">{s.value}</AppText>
                <AppText variant="caption" color="textMuted">
                  {s.label}
                </AppText>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, paddingBottom: spacing.xs },
  hero: { backgroundColor: colors.primary, borderRadius: radius.xxl, padding: spacing.xl, gap: spacing.sm },
  heroAccent: { backgroundColor: colors.accent },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  valueLabel: { marginBottom: spacing.xs + 2 },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, borderRadius: radius.xl, padding: spacing.md, gap: spacing.xxs },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
