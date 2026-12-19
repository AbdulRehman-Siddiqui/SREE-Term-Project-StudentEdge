import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppText, Button, Card, EmptyState, ErrorState, LoadingState, Screen, TopBar } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { timeAgo } from '../../../features/posts/time';
import { loadCv, type StoredCv } from '../../../services/cv';
import { friendlyError } from '../../../services/errors';

export default function CvTab() {
  const profile = useProfile();
  const [cv, setCv] = useState<StoredCv | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    loadCv(profile.uid)
      .then((c) => { setError(null); setCv(c); })
      .catch((e) => setError(friendlyError(e, 'Could not load your CV.')));
  }, [profile.uid]);
  useFocusEffect(load);

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => { setError(null); load(); }} />;
  else if (cv === undefined) body = <LoadingState message="Loading your CV…" />;
  else if (!cv)
    body = (
      <EmptyState
        icon="document-text-outline"
        title="Create your CV"
        message="Answer a short guided form and get an ATS-friendly CV from our standard template."
        actionLabel="Start CV builder"
        onAction={() => router.push('/cv/edit')}
      />
    );
  else
    body = (
      <Screen scroll>
        <Card highlight="primary">
          <AppText variant="heading">{cv.answers.personal.fullName || 'Your CV'}</AppText>
          <AppText color="textMuted">{cv.updatedAt ? `Last updated ${timeAgo(cv.updatedAt)}` : 'Saved'}</AppText>
          <Button title="Preview and export" icon="eye-outline" onPress={() => router.push('/cv/preview')} />
          <Button title="Edit answers" variant="secondary" icon="create-outline" onPress={() => router.push('/cv/edit')} />
        </Card>
      </Screen>
    );

  return (
    <>
      <TopBar title="My CV" subtitle="Guided form · fixed template" />
      {body}
    </>
  );
}
