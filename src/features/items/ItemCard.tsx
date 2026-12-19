import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText, Card, StatusChip } from '../../components';
import { colors, radius, spacing } from '../../theme';
import { redactPhoneNumbers } from '../posts/rules/phone';
import { timeAgo } from '../posts/time';
import type { Item } from './types';

export function ItemCard({ item, children }: { item: Item; children?: ReactNode }) {
  return (
    <Card>
      <Image source={{ uri: item.photoUrl }} style={styles.photo} accessibilityLabel={`Photo of ${item.kind} item`} resizeMode="cover" />
      <View style={styles.row}>
        <View style={styles.chips}>
          <StatusChip label={item.kind === 'lost' ? 'Lost' : 'Found'} tone={item.kind === 'lost' ? 'warning' : 'info'} />
          <StatusChip label={item.status === 'open' ? 'Open' : 'Resolved'} tone={item.status === 'open' ? 'success' : 'neutral'} />
        </View>
        <AppText variant="caption" color="textMuted">
          {timeAgo(item.createdAt)}
        </AppText>
      </View>
      <AppText>{redactPhoneNumbers(item.description)}</AppText>
      <AppText variant="caption" color="textMuted">
        Location: {item.location} · Reported by {item.reporterName}
      </AppText>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.sm, backgroundColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', gap: spacing.xs },
});
