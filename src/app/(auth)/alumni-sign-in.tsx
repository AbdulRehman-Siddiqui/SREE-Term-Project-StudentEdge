import { router } from 'expo-router';
import { useState } from 'react';
import { AppText, Button, Card, goBack, Input, Screen, TopBar, useToast } from '../../components';
import { isValidEmail } from '../../features/auth/rules/password';
import { resetAlumnusPassword, signInAlumnus } from '../../services/alumni';
import { friendlyError } from '../../services/errors';

export default function AlumniSignInScreen() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'signin' | 'reset' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    if (!isValidEmail(email) || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy('signin');
    setError(null);
    try {
      await signInAlumnus(email, password);
    } catch (e) {
      setError(friendlyError(e, 'Sign-in failed. Please try again.'));
      setBusy(null);
    }
  }

  async function reset() {
    if (!isValidEmail(email)) {
      setError('Enter your email first, then tap “Forgot password”.');
      return;
    }
    setBusy('reset');
    setError(null);
    try {
      await resetAlumnusPassword(email);
      toast('If that email is registered, a reset link is on its way.', 'success');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <TopBar title="Alumni sign in" onBack={() => goBack()} />
      <Screen scroll>
        <Card>
          <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
          {error ? (
            <AppText color="danger" accessibilityRole="alert">
              {error}
            </AppText>
          ) : null}
          <Button title="Sign in" loading={busy === 'signin'} disabled={!!busy} onPress={signIn} />
          <Button title="Forgot password" variant="ghost" loading={busy === 'reset'} disabled={!!busy} onPress={reset} />
        </Card>
        <Button title="New here? Register as alumnus" variant="secondary" onPress={() => router.replace('/alumni-register')} />
      </Screen>
    </>
  );
}
