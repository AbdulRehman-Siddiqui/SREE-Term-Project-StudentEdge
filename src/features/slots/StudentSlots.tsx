import { useEffect, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components';
import { friendlyError } from '../../services/errors';
import { subscribeToOpenSlots } from '../../services/slots';
import { spacing } from '../../theme';
import { SlotCard } from './SlotCard';
import type { Slot } from './types';

/** Students: open counselling slots of all faculty. */
export function StudentSlots() {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(
    () =>
      subscribeToOpenSlots(
        (s) => {
          setSlots(s);
          setError(null);
        },
        (e) => setError(friendlyError(e, 'Could not load counselling slots.')),
      ),
    [attempt],
  );

  if (error) return <ErrorState message={error} onRetry={() => setAttempt((a) => a + 1)} />;
  if (!slots) return <LoadingState message="Loading open slots…" />;
  return (
    <FlatList
      data={slots}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => <SlotCard slot={item} showFaculty />}
      ListEmptyComponent={
        <EmptyState icon="calendar-outline" title="No open slots" message="When teachers open counselling slots, they will appear here." />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
