import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppText, Button, Card, ChoiceChips, goBack, Input, Screen, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { canReport, REPORT_REASONS, validateReport, type ReportReason } from '../../../features/moderation/moderationService';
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
  const self = !canReport({ viewerId: profile.uid, viewerRole: null, targetId: userId }).ok;

  async function submit() {
    const v = validateReport({ reporterId: profile.uid, targetId: userId, reason, details });
    setErrors(v.ok ? {} : { reason: v.errors.reason, details: v.errors.details });
    if (!v.ok) return;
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
