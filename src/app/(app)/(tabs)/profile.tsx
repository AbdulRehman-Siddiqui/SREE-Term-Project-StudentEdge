import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, Card, Screen, StatusChip, TopBar, useToast } from '../../../components';
import { useAuth, useProfile } from '../../../features/auth/AuthProvider';
import { initials } from '../../../features/auth/name';
import { ROLE_LABELS } from '../../../features/auth/types';
import { friendlyError } from '../../../services/errors';
import { colors, radius, spacing } from '../../../theme';


export default function ProfileScreen() {
  const profile = useProfile();
  const { signOut } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const faculty = profile.role === 'faculty';

  return (
    <>
      <TopBar title="Profile" accent={faculty} />
      <Screen scroll>
        <Card style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: faculty ? colors.accentLight : colors.primaryLight }]}>
            <AppText variant="title" color={faculty ? 'warning' : 'primary'}>
              {initials(profile.displayName) || '?'}
            </AppText>
          </View>
          <AppText variant="heading" align="center">
            {profile.displayName}
          </AppText>
          <StatusChip label={ROLE_LABELS[profile.role]} tone={faculty ? 'accent' : 'primary'} />
        </Card>
        <Card>
          <Row label="Email" value={profile.email} />
          {profile.rollNumber ? <Row label="Roll number" value={profile.rollNumber} /> : null}
        </Card>
        <Button
          title="Sign out"
          variant="danger"
          icon="log-out-outline"
          loading={busy}
          onPress={async () => {
            setBusy(true);
            try {
              await signOut();
            } catch (e) {
              toast(friendlyError(e), 'error');
              setBusy(false);
            }
          }}
        />
      </Screen>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="label" color="textMuted">
        {label}
      </AppText>
      <AppText selectable>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  row: { gap: spacing.xxs, paddingVertical: spacing.xs },
});
