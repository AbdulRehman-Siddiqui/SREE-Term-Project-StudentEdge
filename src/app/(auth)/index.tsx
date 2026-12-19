import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Card, Icon, Screen, useToast } from '../../components';
import { useAuth } from '../../features/auth/AuthProvider';
import { DEV_ACCOUNTS, devSignInWithMicrosoft, signInWithMicrosoft } from '../../services/auth';
import { DEV_MODE } from '../../services/config';
import { friendlyError } from '../../services/errors';
import { colors, radius, spacing } from '../../theme';

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { error, setError } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function run(key: string, action: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (e) {
      const message = friendlyError(e, 'Sign-in failed. Please try again.');
      setError(message);
      toast(message, 'error');
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.fill}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.xxl }]}>
        <View style={styles.logo}>
          <Icon name="school" size={36} color="primary" />
        </View>
        <AppText variant="title" color="textOnPrimary">
          Student-Edge
        </AppText>
        <AppText color="primaryLight" align="center">
          Referrals, mentorship, CVs, lost & found and counselling for UCP.
        </AppText>
      </View>
      <Screen scroll>
        {error ? (
          <View style={styles.error} accessibilityRole="alert">
            <Icon name="alert-circle" color="danger" size={20} />
            <AppText color="danger" style={{ flex: 1 }}>
              {error}
            </AppText>
          </View>
        ) : null}

        <Card>
          <AppText variant="subheading">Students and faculty</AppText>
          <AppText color="textMuted">Sign in with your @ucp.edu.pk Microsoft account.</AppText>
          <Button
            title="Sign in with Microsoft"
            icon="logo-windows"
            loading={busy === 'microsoft'}
            disabled={!!busy}
            onPress={() => run('microsoft', signInWithMicrosoft)}
          />
        </Card>

        <Card>
          <AppText variant="subheading">Alumni</AppText>
          <AppText color="textMuted">Graduated? Join with your roll number and a personal email.</AppText>
          <Button title="Register as alumnus" variant="secondary" icon="person-add-outline" disabled={!!busy} onPress={() => router.push('/alumni-register')} />
          <Button title="Alumni sign in" variant="ghost" disabled={!!busy} onPress={() => router.push('/alumni-sign-in')} />
        </Card>

        {DEV_MODE ? (
          <Card highlight="accent">
            <AppText variant="subheading">Dev mode: test UCP accounts</AppText>
            <AppText variant="caption" color="textMuted">
              Signs in through the Auth emulator as a Microsoft user. Not available in production builds.
            </AppText>
            <View style={styles.devGrid}>
              {DEV_ACCOUNTS.map((a) => (
                <Button
                  key={a.email}
                  title={a.label}
                  variant={a.email.endsWith('@ucp.edu.pk') ? 'secondary' : 'danger'}
                  loading={busy === a.email}
                  disabled={!!busy}
                  style={styles.devButton}
                  onPress={() => run(a.email, () => devSignInWithMicrosoft(a.email, a.name))}
                />
              ))}
            </View>
          </Card>
        ) : null}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  hero: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  error: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.dangerLight,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  devGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  devButton: { flexGrow: 1, flexBasis: '45%' },
});
