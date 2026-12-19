import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState, SegmentedControl, TopBar } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { PostCard } from '../../../features/posts/PostCard';
import type { Post, PostType } from '../../../features/posts/types';
import { friendlyError } from '../../../services/errors';
import { subscribeToFeed } from '../../../services/posts';
import { spacing } from '../../../theme';

type Filter = 'all' | PostType;

export default function FeedScreen() {
  const profile = useProfile();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    return subscribeToFeed(
      (p) => {
        setPosts(p);
        setError(null);
      },
      (e) => setError(friendlyError(e, 'Could not load the feed.')),
    );
  }, [attempt]);

  const visible = useMemo(() => (posts ?? []).filter((p) => filter === 'all' || p.type === filter), [posts, filter]);

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => { setError(null); setPosts(null); setAttempt((a) => a + 1); }} />;
  else if (!posts) body = <LoadingState message="Loading posts…" />;
  else
    body = (
      <FlatList
        data={visible}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <PostCard post={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="newspaper-outline"
            title="No posts yet"
            message={filter === 'all' ? 'Referral and mentorship offers from alumni will appear here as soon as they are posted.' : 'No posts of this type yet.'}
          />
        }
      />
    );

  return (
    <>
      <TopBar title="Alumni feed" subtitle="Referrals and mentorship from UCP alumni" accent={profile.role === 'faculty'} />
      <View style={styles.filters}>
        <SegmentedControl<Filter>
          accessibilityLabel="Filter posts"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'referral', label: 'Referrals' },
            { value: 'mentorship', label: 'Mentorship' },
          ]}
        />
      </View>
      <View style={styles.fill}>{body}</View>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
