import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AiThinking, AppText, Button, Card, EmptyState, goBack, HeroCard, Icon, LoadingState, Screen, StatusChip, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { applyChanges, hasTextToImprove, listChanges, type CvChange } from '../../../features/cv/ai';
import { AI_FALLBACK_ROUTE, AI_UNAVAILABLE_MESSAGE, AiUnavailableError } from '../../../features/cv/aiFallback';
import type { CvAnswers } from '../../../features/cv/types';
import { suggestCvImprovements } from '../../../services/ai';
import { loadCv, saveCv } from '../../../services/cv';
import { friendlyError } from '../../../services/errors';
import { colors, radius, spacing } from '../../../theme';

type State =
  | { kind: 'loading'; message: string }
  | { kind: 'error'; message: string }
  | { kind: 'empty' }
  | { kind: 'ready'; answers: CvAnswers; changes: CvChange[]; tips: string[] };

/** AI suggestions: Gemini rewords the student's own text; the student picks what to keep. */
export default function CvAiScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [state, setState] = useState<State>({ kind: 'loading', message: 'Loading your CV…' });
  const [accepted, setAccepted] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        setState({ kind: 'loading', message: 'Loading your CV…' });
        const stored = await loadCv(profile.uid);
        if (!stored || !hasTextToImprove(stored.answers)) {
          if (live) setState({ kind: 'empty' });
          return;
        }
        if (live) setState({ kind: 'loading', message: 'Gemini is reading your CV…' });
        const s = await suggestCvImprovements(stored.answers);
        const changes = listChanges(stored.answers, s);
        if (!live) return;
        setAccepted(new Set(changes.map((c) => c.id)));
        setState({ kind: 'ready', answers: stored.answers, changes, tips: s.tips });
      } catch (e) {
        // Whatever went wrong, the student sees one calm message; the technical reason stays in the console.
        if (!(e instanceof AiUnavailableError)) console.warn('[AI] suggestions unavailable:', e);
        if (live) setState({ kind: 'error', message: AI_UNAVAILABLE_MESSAGE });
      }
    })();
    return () => {
      live = false;
    };
  }, [profile.uid, attempt]);

  const count = state.kind === 'ready' ? state.changes.filter((c) => accepted.has(c.id)).length : 0;
  const toggle = (id: string) =>
    setAccepted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  async function apply() {
    if (state.kind !== 'ready') return;
    setSaving(true);
    try {
      await saveCv(profile.uid, applyChanges(state.answers, state.changes, accepted));
      toast(`Applied ${count} suggestion${count === 1 ? '' : 's'} to your CV.`, 'success');
      router.replace('/cv/preview');
    } catch (e) {
      toast(friendlyError(e, 'Could not save your CV.'), 'error');
    } finally {
      setSaving(false);
    }
  }

  const body = (() => {
    if (state.kind === 'loading') return state.message.startsWith('Gemini') ? <AiThinking /> : <LoadingState message={state.message} />;
    if (state.kind === 'error')
      return (
        <View style={styles.fallback}>
          <View style={styles.fallbackIcon}>
            <Icon name="cloud-offline-outline" size={30} color="primary" />
          </View>
          <AppText variant="heading" align="center">
            Your CV is safe
          </AppText>
          <AppText variant="body" color="textMuted" align="center">
            {state.message}
          </AppText>
          <View style={styles.fallbackActions}>
            <Button title="Continue with my CV" icon="document-text-outline" onPress={() => router.replace(AI_FALLBACK_ROUTE)} />
            <Button title="Try again" variant="secondary" icon="refresh" onPress={() => setAttempt((n) => n + 1)} />
          </View>
          <AppText variant="caption" color="textMuted" align="center">
            You can still edit your CV and save it as a PDF.
          </AppText>
        </View>
      );
    if (state.kind === 'empty')
      return (
        <EmptyState
          icon="create-outline"
          title="Nothing to improve yet"
          message="Write a summary or describe a project or experience first. The AI only rewords what you wrote."
          actionLabel="Edit CV"
          onAction={() => router.replace('/cv/edit')}
        />
      );
    return (
      <Screen scroll>
        <HeroCard
          eyebrow="Gemini · free tier"
          title="AI suggestions"
          value={String(state.changes.length)}
          valueLabel={state.changes.length === 1 ? 'suggested rewrite' : 'suggested rewrites'}
        >
          <AppText variant="caption" color="textOnPrimaryMuted">
            Only your own facts, reworded. Tap a card to keep or skip it.
          </AppText>
        </HeroCard>

        {state.changes.length === 0 ? (
          <Card>
            <AppText variant="bodyMedium">Your text already reads well. No rewrites suggested.</AppText>
          </Card>
        ) : (
          state.changes.map((c) => {
            const on = accepted.has(c.id);
            return (
              <Pressable
                key={c.id}
                onPress={() => toggle(c.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${on ? 'Keep' : 'Skip'} suggestion for ${c.label}`}
              >
                <Card style={[styles.change, on && styles.changeOn]}>
                  <View style={styles.head}>
                    <AppText variant="subheading" style={styles.flex}>
                      {c.label}
                    </AppText>
                    <Icon name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? 'primary' : 'borderStrong'} />
                  </View>
                  <StatusChip label="Before" />
                  <AppText variant="body" color="textMuted" style={styles.before}>
                    {c.before}
                  </AppText>
                  <StatusChip label="AI suggestion" tone="primary" />
                  <AppText variant="body">{c.after}</AppText>
                </Card>
              </Pressable>
            );
          })
        )}

        {state.tips.length > 0 ? (
          <Card style={styles.tips}>
            <View style={styles.head}>
              <Icon name="bulb-outline" size={18} color="warning" />
              <AppText variant="subheading">Ideas to strengthen your CV</AppText>
            </View>
            {state.tips.map((t) => (
              <AppText key={t} variant="body">
                • {t}
              </AppText>
            ))}
          </Card>
        ) : null}

        {state.changes.length > 0 ? (
          <Button title={count ? `Apply ${count} to my CV` : 'Select at least one'} icon="checkmark" disabled={!count} loading={saving} onPress={apply} />
        ) : null}
        <Button title="Ask again" variant="secondary" icon="refresh" onPress={() => setAttempt((n) => n + 1)} />
        <AppText variant="caption" color="textMuted" align="center">
          Your name and contact details are never sent to the AI. Check every suggestion before you use it.
        </AppText>
      </Screen>
    );
  })();

  return (
    <>
      <TopBar title="Improve with AI" onBack={goBack} />
      {body}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  change: { gap: spacing.sm, borderWidth: 1.5, borderColor: colors.border },
  changeOn: { borderColor: colors.primary, backgroundColor: colors.surface },
  before: { textDecorationLine: 'line-through', textDecorationColor: colors.borderStrong },
  fallback: { flex: 1, padding: spacing.xl, gap: spacing.md, justifyContent: 'center' },
  fallbackIcon: { alignSelf: 'center', width: 64, height: 64, borderRadius: radius.lg, backgroundColor: colors.tintPurple, alignItems: 'center', justifyContent: 'center' },
  fallbackActions: { gap: spacing.sm, marginTop: spacing.sm },
  tips: { gap: spacing.sm, backgroundColor: colors.tintAmber, borderRadius: radius.lg },
});
