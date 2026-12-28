import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, type ButtonProps } from '../../components';
import { spacing } from '../../theme';
import type { UserProfile } from '../auth/types';
import { canReport } from '../moderation/moderationService';
import { ReportButton } from '../reports/ReportButton';
import { RESPONSE_LABELS, RESPONSE_TYPES, responseBlocker, responseCountLabel, responseKey, type ResponseCounts, type ResponseType } from './rules/claim';
import type { Item } from './types';
import type { ItemResponses } from './useItemResponses';

interface ItemActionsProps {
  item: Item;
  profile: UserProfile;
  responses: ItemResponses;
  onResolve: (item: Item) => void;
}

/** The buttons under an item: one set for the person who reported it, another for everyone else. */
export function ItemActions({ item, profile, responses, onResolve }: ItemActionsProps) {
  if (item.status === 'open' && item.reporterId === profile.uid) {
    return <OwnerActions counts={responses.counts[item.id] ?? {}} onResolve={() => onResolve(item)} />;
  }
  if (!canReport({ viewerId: profile.uid, viewerRole: profile.role, targetId: item.reporterId }).ok) return null;
  return (
    <>
      {responseBlocker(profile.uid, item) ? null : <ResponseButtons item={item} responses={responses} />}
      <ReportButton userId={item.reporterId} name={item.reporterName} />
    </>
  );
}

function OwnerActions({ counts, onResolve }: { counts: ResponseCounts; onResolve: () => void }) {
  const label = responseCountLabel(counts);
  return (
    <>
      {label ? <Button title={label} icon="people-outline" onPress={() => router.push('/item-responses')} /> : null}
      <Button title="Mark as resolved" variant="secondary" icon="checkmark-done-outline" onPress={onResolve} />
    </>
  );
}

const SEND_LOOK: Record<ResponseType, Pick<ButtonProps, 'variant' | 'icon'>> = {
  found: { variant: 'primary', icon: 'hand-left-outline' },
  mine: { variant: 'accent', icon: 'person-outline' },
};
const SENT_LOOK: Pick<ButtonProps, 'variant' | 'icon'> = { variant: 'secondary', icon: 'checkmark-circle' };

function ResponseButtons({ item, responses }: { item: Item; responses: ItemResponses }) {
  return (
    <View style={styles.row}>
      {RESPONSE_TYPES.map((type) => {
        const key = responseKey(item.id, type);
        const sent = responses.responded.has(key);
        return (
          <Button
            key={type}
            title={sent ? RESPONSE_LABELS[type].done : RESPONSE_LABELS[type].action}
            {...(sent ? SENT_LOOK : SEND_LOOK[type])}
            loading={responses.responding === key}
            style={[styles.flex, styles.tight]}
            onPress={() => responses.toggle(item, type)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  tight: { paddingHorizontal: spacing.sm },
});
