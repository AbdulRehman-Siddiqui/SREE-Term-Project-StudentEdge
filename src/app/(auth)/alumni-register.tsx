import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, Card, Input, Screen, StatusChip, TopBar, useToast } from '../../components';
import { OTP_LENGTH, OTP_TTL_MS } from '../../features/auth/rules/otp';
import { isValidEmail, validatePassword } from '../../features/auth/rules/password';
import { normalizeRollNumber, ROLL_NUMBER_EXAMPLE, validateRollNumber } from '../../features/auth/rules/rollNumber';
import { completeAlumniRegistration, otpErrorDetails, requestAlumniOtp, verifyAlumniOtp } from '../../services/alumni';
import { DEV_MODE } from '../../services/config';
import { friendlyError } from '../../services/errors';
import { colors, spacing } from '../../theme';

type Step = 'details' | 'otp' | 'password';
const STEPS: Step[] = ['details', 'otp', 'password'];
const STEP_TITLES: Record<Step, string> = { details: 'Your details', otp: 'Verify email', password: 'Set password' };

function useCountdown(until: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const update = () => setNow(Date.now());
    const first = setTimeout(update, 0);
    const t = setInterval(update, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [until]);
  return until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function AlumniRegisterScreen() {
  const toast = useToast();
  const [step, setStep] = useState<Step>('details');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const [code, setCode] = useState('');
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [resendAt, setResendAt] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [token, setToken] = useState('');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const secondsLeft = useCountdown(expiresAt);
  const resendIn = useCountdown(resendAt);

  async function sendCode() {
    const next = {
      name: name.trim() ? null : 'Full name is required.',
      rollNumber: validateRollNumber(rollNumber),
      email: isValidEmail(email) ? null : 'Enter a valid email address.',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return; // roll number is checked before any OTP is sent
    setBusy(true);
    setFormError(null);
    try {
      await requestAlumniOtp({ name: name.trim(), rollNumber: normalizeRollNumber(rollNumber), email: email.trim() });
      // Count down on the device clock; the server enforces the real 10-minute expiry.
      setExpiresAt(Date.now() + OTP_TTL_MS);
      setResendAt(Date.now() + 60_000);
      setLocked(false);
      setCode('');
      setStep('otp');
      toast(`Code sent to ${email.trim()}`, 'success');
    } catch (e) {
      setFormError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (code.length !== OTP_LENGTH) {
      setFormError(`Enter the ${OTP_LENGTH}-digit code.`);
      return;
    }
    setBusy(true);
    setFormError(null);
    try {
      setToken(await verifyAlumniOtp(email.trim(), code));
      setStep('password');
    } catch (e) {
      const { reason } = otpErrorDetails(e);
      if (reason === 'locked' || reason === 'expired' || reason === 'used') setLocked(true);
      setFormError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  async function createAccount() {
    const pErr = validatePassword(password);
    const cErr = password === confirm ? null : 'Passwords do not match.';
    setErrors({ password: pErr, confirm: cErr });
    if (pErr || cErr) return;
    setBusy(true);
    setFormError(null);
    try {
      await completeAlumniRegistration(email.trim(), token, password);
      toast('Welcome to Student-Edge!', 'success');
    } catch (e) {
      setFormError(friendlyError(e));
      setBusy(false);
    }
  }

  const stepIndex = STEPS.indexOf(step);
  const expired = step === 'otp' && expiresAt !== null && secondsLeft === 0;

  return (
    <>
      <TopBar
        title="Alumni registration"
        subtitle={`Step ${stepIndex + 1} of 3 · ${STEP_TITLES[step]}`}
        onBack={() => (stepIndex > 0 && !busy ? setStep(STEPS[stepIndex - 1]!) : router.back())}
      />
      <Screen scroll>
        <View style={styles.progress}>
          {STEPS.map((s, i) => (
            <View key={s} style={[styles.bar, { opacity: i <= stepIndex ? 1 : 0.25 }]} />
          ))}
        </View>

        {formError ? (
          <Card style={styles.errorCard}>
            <AppText color="danger" accessibilityRole="alert">
              {formError}
            </AppText>
          </Card>
        ) : null}

        {step === 'details' ? (
          <Card>
            <AppText color="textMuted">
              Graduated from UCP? Register with your roll number and a personal email. We will email you a 6-digit code.
            </AppText>
            <Input label="Full name" required value={name} onChangeText={setName} error={errors.name} autoComplete="name" />
            <Input
              label="Roll number"
              required
              value={rollNumber}
              onChangeText={setRollNumber}
              error={errors.rollNumber}
              helper={`For example ${ROLL_NUMBER_EXAMPLE}`}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <Input
              label="Personal email"
              required
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <Button title="Send code" icon="mail-outline" loading={busy} onPress={sendCode} />
          </Card>
        ) : null}

        {step === 'otp' ? (
          <Card>
            <AppText>
              Enter the 6-digit code sent to <AppText variant="bodyMedium">{email.trim()}</AppText>.
            </AppText>
            <View style={styles.row}>
              <StatusChip label={expired ? 'Code expired' : `Expires in ${mmss(secondsLeft)}`} tone={expired ? 'danger' : 'info'} />
              <StatusChip label="Max 5 attempts" tone="neutral" />
            </View>
            {DEV_MODE ? (
              <AppText variant="caption" color="textMuted">
                Dev mode: the code is printed in the app console and the Firebase emulator log.
              </AppText>
            ) : null}
            <Input
              label="Verification code"
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, OTP_LENGTH))}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              style={styles.code}
            />
            <Button title="Verify" loading={busy} disabled={locked || expired} onPress={verify} />
            <Button
              title={resendIn > 0 ? `Resend code in ${resendIn}s` : 'Send a new code'}
              variant="ghost"
              disabled={resendIn > 0 || busy}
              onPress={sendCode}
            />
          </Card>
        ) : null}

        {step === 'password' ? (
          <Card>
            <AppText color="textMuted">Email verified. Choose a password for signing in.</AppText>
            <Input label="Password" required value={password} onChangeText={setPassword} secureTextEntry error={errors.password} helper="At least 8 characters with a letter and a number" />
            <Input label="Confirm password" required value={confirm} onChangeText={setConfirm} secureTextEntry error={errors.confirm} />
            <Button title="Create account" loading={busy} onPress={createAccount} />
          </Card>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: 'row', gap: spacing.xs },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.primary },
  errorCard: { borderColor: colors.danger },
  row: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  code: { fontSize: 24, letterSpacing: 8, textAlign: 'center' },
});
