import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, StatusChip } from '../../components';
import { spacing } from '../../theme';
import { formatSlotDate, type Slot } from './types';

export function SlotCard({ slot, showFaculty, children }: { slot: Slot; showFaculty?: boolean; children?: ReactNode }) {
  return (
    <Card highlight="accent">
      <View style={styles.row}>
        <AppText variant="subheading">{formatSlotDate(slot.date)}</AppText>
        <StatusChip label={slot.status === 'open' ? 'Open' : 'Booked'} tone={slot.status === 'open' ? 'success' : 'neutral'} />
      </View>
      <AppText>
        {slot.start} – {slot.end}
      </AppText>
      {showFaculty ? (
        <AppText variant="caption" color="textMuted">
          with {slot.facultyName}
        </AppText>
      ) : null}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
});
