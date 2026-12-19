import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Button } from '../../components';
import { spacing } from '../../theme';

/** Small "Report" action shown on other people's posts and items. */
export function ReportButton({ userId, name }: { userId: string; name: string }) {
  return (
    <Button
      title="Report"
      variant="ghost"
      icon="flag-outline"
      style={styles.button}
      onPress={() => router.push({ pathname: '/report/[userId]', params: { userId, name } })}
    />
  );
}

const styles = StyleSheet.create({ button: { height: 36, paddingHorizontal: spacing.sm } });
