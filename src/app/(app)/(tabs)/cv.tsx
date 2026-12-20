import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AiButton, AppText, Button, Card, ErrorState, HeroCard, Icon, LoadingState, Screen, TopBar, type IconName } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { parseSkills } from '../../../features/cv/validation';
import type { CvAnswers } from '../../../features/cv/types';
import { timeAgo } from '../../../features/posts/time';
import { loadCv, type StoredCv } from '../../../services/cv';
import { friendlyError } from '../../../services/errors';
import { colors, radius, spacing, type ColorName } from '../../../theme';

const SECTIONS: { key: string; label: string; icon: IconName; bg: ColorName; fg: ColorName; done: (a: CvAnswers) => boolean }[] = [
  { key: 'personal', label: 'Personal details', icon: 'person', bg: 'tintPurple', fg: 'primary', done: (a) => !!a.personal.fullName && !!a.personal.summary },
  { key: 'education', label: 'Education', icon: 'school', bg: 'tintBlue', fg: 'info', done: (a) => a.education.length > 0 },
  { key: 'skills', label: 'Skills', icon: 'flash', bg: 'tintAmber', fg: 'warning', done: (a) => parseSkills(a.skills).length >= 3 },
  { key: 'projects', label: 'Projects', icon: 'code-slash', bg: 'tintMint', fg: 'mint', done: (a) => a.projects.length > 0 },
  { key: 'experience', label: 'Experience', icon: 'briefcase', bg: 'tintPink', fg: 'pink', done: (a) => a.experience.length > 0 },
];

export default function CvTab() {
  const profile = useProfile();
  const [cv, setCv] = useState<StoredCv | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    loadCv(profile.uid)
      .then((c) => {
        setError(null);
        setCv(c);
      })
      .catch((e) => setError(friendlyError(e, 'Could not load your CV.')));
  }, [profile.uid]);
  useFocusEffect(load);

  let body;
  if (error)
    body = (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          load();
        }}
      />
    );
  else if (cv === undefined) body = <LoadingState message="Loading your CV…" />;
  else {
    const a = cv?.answers;
    const done = a ? SECTIONS.filter((s) => s.done(a)).length : 0;
    body = (
      <Screen scroll>
        <HeroCard
          eyebrow={cv?.updatedAt ? `Last updated ${timeAgo(cv.updatedAt)}` : 'ATS-friendly template'}
          title={a ? a.personal.fullName || 'Your CV' : 'Build your CV'}
          value={`${done}/5`}
          valueLabel="sections complete"
          stats={[
            { label: 'Education', value: String(a?.education.length ?? 0), icon: 'school-outline' },
            { label: 'Projects', value: String(a?.projects.length ?? 0), icon: 'code-slash-outline' },
            { label: 'Skills', value: String(a ? parseSkills(a.skills).length : 0), icon: 'flash-outline' },
          ]}
        >
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${(done / 5) * 100}%` }]} />
          </View>
        </HeroCard>
        {cv ? (
          <View style={styles.row}>
            <Button title="Preview & PDF" icon="eye-outline" style={styles.flex} onPress={() => router.push('/cv/preview')} />
            <Button title="Edit" variant="secondary" icon="create-outline" style={styles.flex} onPress={() => router.push('/cv/edit')} />
          </View>
        ) : (
          <Button title="Start CV builder" icon="sparkles-outline" onPress={() => router.push('/cv/edit')} />
        )}
        {cv ? (
          <AiButton title="Improve with AI" subtitle="Gemini polishes your summary and bullet points" onPress={() => router.push('/cv/ai')} />
        ) : null}
        <Card style={styles.group}>
          {SECTIONS.map((s, i) => {
            const ok = !!a && s.done(a);
            return (
              <View key={s.key} style={[styles.item, i > 0 && styles.divider]}>
                <View style={[styles.tile, { backgroundColor: colors[s.bg] }]}>
                  <Icon name={s.icon} size={18} color={s.fg} />
                </View>
                <AppText variant="bodyMedium" style={styles.flex} onPress={() => router.push({ pathname: '/cv/edit', params: { section: s.key } })}>
                  {s.label}
                </AppText>
                <Icon name={ok ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={ok ? 'mint' : 'borderStrong'} />
              </View>
            );
          })}
        </Card>
        <AppText variant="caption" color="textMuted" align="center">
          One fixed, single-column template so recruiters’ systems can read it. AI only rewords your own text. No phone numbers.
        </AppText>
      </Screen>
    );
  }

  return (
    <>
      <TopBar title="My CV" subtitle="Guided form · AI suggestions" />
      {body}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing.sm },
  bar: { height: 6, borderRadius: radius.pill, backgroundColor: colors.onPrimaryTile, overflow: 'hidden', marginTop: spacing.xs },
  barFill: { height: 6, borderRadius: radius.pill, backgroundColor: colors.accent },
  group: { padding: 0, gap: 0, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, minHeight: 56 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  tile: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
