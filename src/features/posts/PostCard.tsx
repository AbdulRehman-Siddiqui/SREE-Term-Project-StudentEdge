import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Card, StatusChip } from '../../components';
import { spacing } from '../../theme';
import { redactPhoneNumbers } from './rules/phone';
import { timeAgo } from './time';
import { POST_TYPE_LABELS, type Post } from './types';

export function PostCard({ post, actions, footer }: { post: Post; actions?: ReactNode; footer?: ReactNode }) {
  return (
    <Card testID={`post-${post.id}`}>
      <View style={styles.row}>
        <StatusChip label={POST_TYPE_LABELS[post.type]} tone={post.type === 'referral' ? 'primary' : 'info'} />
        <AppText variant="caption" color="textMuted">
          {timeAgo(post.createdAt)}
        </AppText>
      </View>
      <AppText variant="subheading">{redactPhoneNumbers(post.title)}</AppText>
      <AppText>{redactPhoneNumbers(post.details)}</AppText>
      <View style={styles.row}>
        <AppText variant="caption" color="textMuted">
          by {post.authorName} · Alumnus
        </AppText>
        {actions}
      </View>
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
});
