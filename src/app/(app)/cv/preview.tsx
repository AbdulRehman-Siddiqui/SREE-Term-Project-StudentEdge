import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, EmptyState, ErrorState, goBack, LoadingState, Screen, TopBar } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { CvView } from '../../../features/cv/CvView';
import { buildCv } from '../../../features/cv/template';
import type { CvAnswers } from '../../../features/cv/types';
import { loadCv } from '../../../services/cv';
import { friendlyError } from '../../../services/errors';

export default function CvPreviewScreen() {
  const profile = useProfile();
  const [answers, setAnswers] = useState<CvAnswers | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    loadCv(profile.uid)
      .then((s) => { setError(null); setAnswers(s?.answers ?? null); })
      .catch((e) => setError(friendlyError(e, 'Could not load your CV.')));
  }, [profile.uid]);
  useEffect(load, [load]);

  const cv = useMemo(() => (answers ? buildCv(answers) : null), [answers]);

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => { setError(null); load(); }} />;
  else if (answers === undefined) body = <LoadingState message="Building your CV…" />;
  else if (!cv) body = <EmptyState icon="document-text-outline" title="No CV yet" message="Fill the guided form to generate your CV." actionLabel="Start" onAction={() => router.replace('/cv/edit')} />;
  else
    body = (
      <Screen scroll>
        <CvView cv={cv} />
        <Button title="Edit answers" variant="secondary" icon="create-outline" onPress={() => router.push('/cv/edit')} />
      </Screen>
    );

  return (
    <>
      <TopBar title="CV preview" subtitle="Student-Edge standard template" onBack={() => goBack('/cv')} />
      {body}
    </>
  );
}
