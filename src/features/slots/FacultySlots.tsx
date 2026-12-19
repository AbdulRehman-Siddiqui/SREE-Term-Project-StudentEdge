import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, ConfirmDialog, EmptyState, ErrorState, LoadingState, useToast } from '../../components';
import { friendlyError } from '../../services/errors';
import { deleteSlot, subscribeToFacultySlots } from '../../services/slots';
import { spacing } from '../../theme';
import type { UserProfile } from '../auth/types';
import { SlotCard } from './SlotCard';
import { formatSlotDate, type Slot } from './types';

/** Faculty: the slots they marked available for counselling. */
export function FacultySlots({ profile, header }: { profile: UserProfile; header?: React.ReactElement }) {
  const toast = useToast();
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [toDelete, setToDelete] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(
    () =>
      subscribeToFacultySlots(
        profile.uid,
        (s) => {
          setSlots(s);
          setError(null);
        },
        (e) => setError(friendlyError(e, 'Could not load your slots.')),
      ),
    [profile.uid, attempt],
  );

  async function remove() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await deleteSlot(toDelete.id);
      toast('Slot deleted.', 'success');
      setToDelete(null);
    } catch (e) {
      toast(friendlyError(e, 'Could not delete the slot. Booked slots cannot be deleted.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => setAttempt((a) => a + 1)} />;
  if (!slots) return <LoadingState message="Loading your slots…" />;

  return (
    <>
      <View style={styles.action}>
        <Button title="Add counselling slot" variant="accent" icon="add-circle-outline" onPress={() => router.push('/slots/new')} />
      </View>
      <FlatList
        data={slots}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <SlotCard slot={item}>
            {item.status === 'open' ? (
              <Button title="Delete slot" variant="danger" icon="trash-outline" onPress={() => setToDelete(item)} />
            ) : null}
          </SlotCard>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No upcoming slots"
            message="Mark some of your office hours as available so students can book counselling."
          />
        }
      />
      <ConfirmDialog
        visible={!!toDelete}
        title="Delete this slot?"
        message={toDelete ? `${formatSlotDate(toDelete.date)}, ${toDelete.start}–${toDelete.end}` : undefined}
        confirmLabel="Delete"
        destructive
        busy={busy}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  action: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
