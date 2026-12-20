import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components';
import { colors, radius, shadow, spacing } from '../../theme';
import type { CvDocument, CvSectionKey } from './template';

/**
 * On-screen rendering of the fixed template. Mirrors the PDF layout: single column,
 * name, contact line, then sections with a rule under each heading.
 */
export function CvView({ cv, onEditSection }: { cv: CvDocument; onEditSection?: (key: CvSectionKey) => void }) {
  return (
    <View style={styles.page} accessibilityLabel={`CV of ${cv.name}`}>
      <AppText variant="title" align="center" style={styles.ink}>
        {cv.name}
      </AppText>
      <AppText variant="caption" align="center" style={styles.muted}>
        {cv.contact.join('  |  ')}
      </AppText>
      {cv.sections.map((s) => (
        <View key={s.key} style={styles.section}>
          <View style={styles.headingRow}>
            <AppText variant="label" style={[styles.ink, styles.heading]}>
              {s.title.toUpperCase()}
            </AppText>
            {onEditSection ? (
              <AppText
                variant="label"
                color="primary"
                accessibilityRole="button"
                accessibilityLabel={`Edit ${s.title}`}
                onPress={() => onEditSection(s.key)}
                suppressHighlighting
              >
                Edit
              </AppText>
            ) : null}
          </View>
          <View style={styles.rule} />
          {s.items.map((it, i) => (
            <View key={i} style={styles.item}>
              {it.heading || it.meta ? (
                <View style={styles.headingRow}>
                  <AppText variant="bodyMedium" style={[styles.ink, styles.flex]}>
                    {it.heading}
                  </AppText>
                  {it.meta ? (
                    <AppText variant="caption" style={[styles.muted, styles.meta]}>
                      {it.meta}
                    </AppText>
                  ) : null}
                </View>
              ) : null}
              {it.subheading ? (
                <AppText variant="caption" style={styles.muted}>
                  {it.subheading}
                </AppText>
              ) : null}
              {it.bullets.map((b, j) => (
                <AppText key={j} style={styles.ink}>
                  {s.key === 'summary' || s.key === 'skills' ? b : `•  ${b}`}
                </AppText>
              ))}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.xl, gap: spacing.xs, ...shadow },
  ink: { color: colors.text },
  muted: { color: colors.textMuted },
  meta: { flexShrink: 1, maxWidth: '50%', textAlign: 'right' },
  section: { marginTop: spacing.lg, gap: spacing.xs },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.sm },
  heading: { letterSpacing: 1 },
  rule: { height: 1, backgroundColor: colors.text, opacity: 0.6 },
  item: { marginTop: spacing.xs, gap: spacing.xxs },
  flex: { flex: 1 },
});
