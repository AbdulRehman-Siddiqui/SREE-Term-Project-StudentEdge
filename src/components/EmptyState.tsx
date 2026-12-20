import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'error';
}

/** Centred illustration + message. Used for empty lists and, via helpers below, loading and error states. */
export function EmptyState({ icon = 'albums-outline', title, message, actionLabel, onAction, tone = 'neutral' }: EmptyStateProps) {
  const error = tone === 'error';
  return (
    <View style={styles.wrap} accessibilityRole={error ? 'alert' : undefined}>
      <View style={[styles.badge, { backgroundColor: error ? colors.tintPink : colors.tintPurple }]}>
        <Icon name={icon} size={26} color={error ? 'pink' : 'primary'} />
      </View>
      <AppText variant="subheading" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText color="textMuted" align="center" style={styles.message}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} variant={error ? "secondary" : "primary"} style={styles.action} /> : null}
    </View>
  );
}

export function LoadingState({ message = 'Loading…' }: { message?: string }) {
  return (
    <View style={styles.wrap} accessibilityLabel={message}>
      <ActivityIndicator color={colors.textMuted} />
      <AppText variant="caption" color="textMuted">{message}</AppText>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      tone="error"
      icon="cloud-offline-outline"
      title="Something went wrong"
      message={message}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.sm },
  badge: { width: 64, height: 64, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  message: { maxWidth: 300 },
  action: { marginTop: spacing.sm, minWidth: 160 },
});
