import { useEffect, useState } from 'react';
import { FlatList, Linking, StyleSheet, View } from 'react-native';
import { AppText, Button, Card, EmptyState, ErrorState, HeroCard, LoadingState, StatusChip, TopBar, goBack } from '../../components';
import { useProfile } from '../../features/auth/AuthProvider';
import { initials } from '../../features/auth/name';
import { RESPONSE_LABELS } from '../../features/items/rules/claim';
import type { ItemResponse } from '../../features/items/types';
import { timeAgo } from '../../features/posts/time';
import { friendlyError } from '../../services/errors';
import { subscribeToResponsesForReporter } from '../../services/items';
import { colors, radius, spacing } from '../../theme';

/** People who found your lost item, or say your found item is theirs. */
export default function ItemResponsesScreen() {
  const profile = useProfile();
  const [list, setList] = useState<ItemResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(
    () =>
      subscribeToResponsesForReporter(
        profile.uid,
        (l) => {
          setList(l);
          setError(null);
        },
        (e) => setError(friendlyError(e, 'Could not load responses.')),
      ),
    [profile.uid, attempt],
  );

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => setAttempt((a) => a + 1)} />;
  else if (!list) body = <LoadingState message="Loading responses…" />;
  else
    body = (
      <FlatList
        data={list}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <HeroCard
            eyebrow="Your lost & found reports"
            title="Responses"
            value={String(list.length)}
            valueLabel={list.length === 1 ? 'person responded' : 'people responded'}
            stats={[
              { label: 'Found it', value: String(list.filter((r) => r.type === 'found').length), icon: 'hand-left-outline' },
              { label: 'Say theirs', value: String(list.filter((r) => r.type === 'mine').length), icon: 'person-outline' },
              { label: 'Items', value: String(new Set(list.map((r) => r.itemId)).size), icon: 'cube-outline' },
            ]}
          />
        }
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <View style={styles.avatar}>
                <AppText variant="label" color="mint">
                  {initials(item.responderName)}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="subheading">{item.responderName}</AppText>
                <AppText variant="caption" color="textMuted">
                  {RESPONSE_LABELS[item.type].inbox} · {timeAgo(item.createdAt)}
                </AppText>
              </View>
              <StatusChip label={RESPONSE_LABELS[item.type].chip} tone={item.type === 'found' ? 'success' : 'info'} />
            </View>
            <AppText color="textMuted" numberOfLines={2}>
              “{item.itemDescription}”
            </AppText>
            <Button
              title={`Email ${item.responderName.split(' ')[0]}`}
              variant="secondary"
              icon="mail-outline"
              onPress={() => Linking.openURL(`mailto:${item.responderEmail}?subject=${encodeURIComponent('Lost & found item (Student-Edge)')}`)}
            />
          </Card>
        )}
        ListEmptyComponent={<EmptyState icon="people-outline" title="No responses yet" message="When someone taps “I found this” or “This is mine” on your report, they appear here." />}
      />
    );

  return (
    <>
      <TopBar title="Responses" subtitle="Agree a place on campus to hand it over" onBack={() => goBack('/items')} />
      <View style={styles.flex}>{body}</View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: spacing.xxs },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.tintMint, alignItems: 'center', justifyContent: 'center' },
});
