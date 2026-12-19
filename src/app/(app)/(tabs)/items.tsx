import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, ConfirmDialog, EmptyState, ErrorState, LoadingState, SegmentedControl, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { ItemCard } from '../../../features/items/ItemCard';
import { ReportButton } from '../../../features/reports/ReportButton';
import type { Item, ItemStatus } from '../../../features/items/types';
import { friendlyError } from '../../../services/errors';
import { markItemResolved, subscribeToItems } from '../../../services/items';
import { spacing } from '../../../theme';

export default function LostAndFoundScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [status, setStatus] = useState<ItemStatus>('open');
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [toResolve, setToResolve] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(
    () =>
      subscribeToItems(
        status,
        (i) => {
          setItems(i);
          setError(null);
        },
        (e) => setError(friendlyError(e, 'Could not load lost and found items.')),
      ),
    [status, attempt],
  );

  async function resolve() {
    if (!toResolve) return;
    setBusy(true);
    try {
      await markItemResolved(toResolve.id);
      toast('Marked as resolved. Thank you!', 'success');
      setToResolve(null);
    } catch (e) {
      toast(friendlyError(e, 'Could not update the item.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => { setError(null); setAttempt((a) => a + 1); }} />;
  else if (!items) body = <LoadingState message="Loading items…" />;
  else
    body = (
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ItemCard item={item}>
            {item.status === 'open' && item.reporterId === profile.uid ? (
              <Button title="Mark as resolved" variant="secondary" icon="checkmark-done-outline" onPress={() => setToResolve(item)} />
            ) : item.reporterId !== profile.uid ? (
              <ReportButton userId={item.reporterId} name={item.reporterName} />
            ) : null}
          </ItemCard>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title={status === 'open' ? 'Nothing reported' : 'No resolved items yet'}
            message={status === 'open' ? 'Lost something or found something on campus? Report it with a photo.' : 'Items marked as returned will show here.'}
          />
        }
      />
    );

  return (
    <>
      <TopBar title="Lost & Found" subtitle="Help items find their owners" accent={profile.role === 'faculty'} />
      <View style={styles.header}>
        <Button title="Report an item" icon="camera-outline" variant={profile.role === 'faculty' ? 'accent' : 'primary'} onPress={() => router.push('/items/new')} />
        <SegmentedControl<ItemStatus>
          accessibilityLabel="Item status"
          value={status}
          onChange={(s) => {
            setItems(null);
            setStatus(s);
          }}
          options={[
            { value: 'open', label: 'Open' },
            { value: 'resolved', label: 'Resolved' },
          ]}
        />
      </View>
      <View style={styles.fill}>{body}</View>
      <ConfirmDialog
        visible={!!toResolve}
        title="Mark as resolved?"
        message="Do this once the item is back with its owner. It moves to the Resolved list."
        confirmLabel="Mark resolved"
        busy={busy}
        onConfirm={resolve}
        onCancel={() => setToResolve(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
