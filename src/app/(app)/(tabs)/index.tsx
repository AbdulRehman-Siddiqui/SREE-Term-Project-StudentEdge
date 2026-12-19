import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, ConfirmDialog, EmptyState, ErrorState, LoadingState, SegmentedControl, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { PostCard } from '../../../features/posts/PostCard';
import { ReportButton } from '../../../features/reports/ReportButton';
import type { Post, PostType } from '../../../features/posts/types';
import { friendlyError } from '../../../services/errors';
import { deletePost, subscribeToFeed } from '../../../services/posts';
import { spacing } from '../../../theme';

type Filter = 'all' | PostType;

export default function FeedScreen() {
  const profile = useProfile();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [attempt, setAttempt] = useState(0);
  const [toDelete, setToDelete] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deletePost(toDelete.id);
      toast('Post deleted.', 'success');
      setToDelete(null);
    } catch (e) {
      toast(friendlyError(e, 'Could not delete the post.'), 'error');
    } finally {
      setDeleting(false);
    }
  }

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
        renderItem={({ item }) => (
          <PostCard
            post={item}
            actions={
              item.authorId === profile.uid ? (
                <Button title="Delete" variant="ghost" icon="trash-outline" onPress={() => setToDelete(item)} style={styles.delete} />
              ) : profile.role !== 'admin' ? (
                <ReportButton userId={item.authorId} name={item.authorName} />
              ) : null
            }
          />
        )}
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
      {profile.role === 'alumnus' ? (
        <View style={styles.filters}>
          <Button title="Post a referral or mentorship offer" icon="add-circle-outline" onPress={() => router.push('/posts/new')} />
        </View>
      ) : null}
      <View style={styles.fill}>{body}</View>
      <ConfirmDialog
        visible={!!toDelete}
        title="Delete this post?"
        message="It will be removed from the feed for everyone."
        confirmLabel="Delete"
        destructive
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  delete: { height: 36, paddingHorizontal: spacing.sm },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
