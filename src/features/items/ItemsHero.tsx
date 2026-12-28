import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, HeroCard } from '../../components';
import { spacing } from '../../theme';
import type { UserProfile } from '../auth/types';
import type { Item, ItemKind, ItemStatus } from './types';

const openReportForm = (kind: ItemKind) => router.push({ pathname: '/items/new', params: { kind } });

/** Card above the list: totals, and the two report buttons. */
export function ItemsHero({ items, status, profile }: { items: Item[]; status: ItemStatus; profile: UserProfile }) {
  const count = (matches: (item: Item) => boolean) => String(items.filter(matches).length);
  const open = status === 'open';
  return (
    <HeroCard
      accent={profile.role === 'faculty'}
      eyebrow={open ? 'On campus right now' : 'Back with their owners'}
      title="Lost & Found"
      value={String(items.length)}
      valueLabel={open ? 'open reports' : 'items returned'}
      stats={[
        { label: 'Lost', value: count((i) => i.kind === 'lost'), icon: 'help-circle-outline' },
        { label: 'Found', value: count((i) => i.kind === 'found'), icon: 'hand-left-outline' },
        { label: 'Yours', value: count((i) => i.reporterId === profile.uid), icon: 'person-outline' },
      ]}
    >
      <View style={styles.actions}>
        <Button title="Report lost" icon="help-circle-outline" variant="secondary" style={[styles.flex, styles.tight]} onPress={() => openReportForm('lost')} />
        <Button title="Report found" icon="hand-left-outline" variant="secondary" style={[styles.flex, styles.tight]} onPress={() => openReportForm('found')} />
      </View>
    </HeroCard>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  flex: { flex: 1 },
  tight: { paddingHorizontal: spacing.sm },
});
