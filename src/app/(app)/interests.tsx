import { useEffect, useState } from 'react';
import { FlatList, Linking, StyleSheet, View } from 'react-native';
import { AppText, Button, Card, EmptyState, ErrorState, HeroCard, LoadingState, StatusChip, TopBar, goBack } from '../../components';
import { useProfile } from '../../features/auth/AuthProvider';
import { initials } from '../../features/auth/name';
import { timeAgo } from '../../features/posts/time';
import { POST_TYPE_LABELS, type PostInterest } from '../../features/posts/types';
import { friendlyError } from '../../services/errors';
import { subscribeToInterestsForAuthor } from '../../services/posts';
import { colors, radius, spacing } from '../../theme';

/** Alumni: students who said they want one of your referrals or mentorship offers. */
export default function InterestsScreen() {
  const profile = useProfile();
  const [list, setList] = useState<PostInterest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(
    () =>
      subscribeToInterestsForAuthor(
        profile.uid,
        (l) => {
          setList(l);
          setError(null);
        },
        (e) => setError(friendlyError(e, 'Could not load interested students.')),
      ),
    [profile.uid, attempt],
  );

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => setAttempt((a) => a + 1)} />;
  else if (!list) body = <LoadingState message="Loading interested students…" />;
  else
    body = (
      <FlatList
        data={list}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <HeroCard
            eyebrow="Your offers"
            title="Interested students"
            value={String(list.length)}
            valueLabel={list.length === 1 ? 'student wants your help' : 'students want your help'}
            stats={[
              { label: 'Referrals', value: String(list.filter((i) => i.postType === 'referral').length), icon: 'briefcase-outline' },
              { label: 'Mentorship', value: String(list.filter((i) => i.postType === 'mentorship').length), icon: 'people-outline' },
              { label: 'Posts', value: String(new Set(list.map((i) => i.postId)).size), icon: 'newspaper-outline' },
            ]}
          />
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <View style={styles.avatar}>
                <AppText variant="label" color="primary">
                  {initials(item.studentName)}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="subheading">{item.studentName}</AppText>
                <AppText variant="caption" color="textMuted">
                  {item.studentRoll ?? 'Student'} · {timeAgo(item.createdAt)}
                </AppText>
              </View>
              <StatusChip label={POST_TYPE_LABELS[item.postType]} tone={item.postType === 'referral' ? 'primary' : 'info'} />
            </View>
            <AppText color="textMuted" numberOfLines={2}>
              On “{item.postTitle}”
            </AppText>
            <Button
              title="Email student"
              variant="secondary"
              icon="mail-outline"
              onPress={() => Linking.openURL(`mailto:${item.studentEmail}?subject=${encodeURIComponent(`Re: ${item.postTitle} (Student-Edge)`)}`)}
            />
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState icon="people-outline" title="No one yet" message="When students tap “I’m interested” on your posts, they will appear here." />
        }
      />
    );

  return (
    <>
      <TopBar title="Interested students" subtitle="Reach them on their UCP email" onBack={() => goBack('/')} />
      <View style={styles.flex}>{body}</View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: spacing.xxs },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.tintPurple, alignItems: 'center', justifyContent: 'center' },
});
