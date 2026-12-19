import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppText, Button, Card, ChoiceChips, goBack, Input, Screen, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { containsPhoneNumber } from '../../../features/posts/rules/phone';
import { REPORT_REASONS, type ReportReason } from '../../../features/reports/types';
import { friendlyError } from '../../../services/errors';
import { reportUser } from '../../../services/reports';

export default function ReportUserScreen() {
  const profile = useProfile();
  const toast = useToast();
  const { userId, name } = useLocalSearchParams<{ userId: string; name?: string }>();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<{ reason?: string; details?: string }>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const self = userId === profile.uid;

  async function submit() {
    const e: typeof errors = {};
    if (!reason) e.reason = 'Choose a reason.';
    if (reason === 'Other' && !details.trim()) e.details = 'Tell the admin what happened.';
    if (containsPhoneNumber(details)) e.details = 'Remove phone numbers.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError(null);
    try {
      await reportUser(userId, reason!, details);
      toast('Thanks. Your report was received.', 'success');
      goBack();
    } catch (err) {
      setError(friendlyError(err, 'Could not send the report. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <>
      <TopBar title="Report user" subtitle={name ? `Reporting ${name}` : undefined} onBack={() => goBack()} />
      <Screen scroll>
        {self ? (
          <AppText color="textMuted">You cannot report yourself.</AppText>
        ) : (
          <Card>
            <AppText color="textMuted">
              Reports are anonymous to the person you report. The admin reviews a user once 3 different people have reported them.
            </AppText>
            <ChoiceChips label="Reason" choices={REPORT_REASONS.map((r) => ({ value: r, label: r }))} value={reason} onChange={setReason} error={errors.reason} />
            <Input label="Details" multiline value={details} onChangeText={setDetails} error={errors.details} maxLength={500} helper="Optional unless you chose Other." />
            {error ? <AppText color="danger" accessibilityRole="alert">{error}</AppText> : null}
            <Button title="Send report" variant="danger" icon="flag-outline" loading={busy} onPress={submit} />
          </Card>
        )}
      </Screen>
    </>
  );
}
