import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { AiButton, Button, EmptyState, ErrorState, goBack, LoadingState, Screen, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { CvView } from '../../../features/cv/CvView';
import { cvFileName, renderCvHtml } from '../../../features/cv/html';
import { buildCv } from '../../../features/cv/template';
import type { CvAnswers } from '../../../features/cv/types';
import { loadCv } from '../../../services/cv';
import { friendlyError } from '../../../services/errors';
import { savePdfToDevice } from '../../../services/pdf';

export default function CvPreviewScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [answers, setAnswers] = useState<CvAnswers | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  // Reload whenever the screen gains focus, so edits made from the preview show up on return.
  const load = useCallback(() => {
    loadCv(profile.uid)
      .then((s) => {
        setError(null);
        setAnswers(s?.answers ?? null);
      })
      .catch((e) => setError(friendlyError(e, 'Could not load your CV.')));
  }, [profile.uid]);
  useFocusEffect(load);

  const cv = useMemo(() => (answers ? buildCv(answers) : null), [answers]);

  async function exportPdf() {
    if (!cv) return;
    setExporting(true);
    try {
      const result = await savePdfToDevice(renderCvHtml(cv), cvFileName(cv.name));
      if (result === 'saved') toast(`Saved ${cvFileName(cv.name)} to your device.`, 'success');
      else if (result === 'shared') toast('Choose where to save your CV.', 'info');
      else if (result === 'printed') toast('Choose “Save as PDF” in the print dialog.', 'info');
    } catch (e) {
      toast(friendlyError(e, 'Could not export the PDF. Please try again.'), 'error');
    } finally {
      setExporting(false);
    }
  }

  let body;
  if (error) body = <ErrorState message={error} onRetry={() => { setError(null); load(); }} />;
  else if (answers === undefined) body = <LoadingState message="Building your CV…" />;
  else if (!cv)
    body = (
      <EmptyState icon="document-text-outline" title="No CV yet" message="Fill the guided form to generate your CV." actionLabel="Start" onAction={() => router.replace('/cv/edit')} />
    );
  else
    body = (
      <Screen scroll>
        <CvView cv={cv} onEditSection={(key) => router.push({ pathname: '/cv/edit', params: { section: key, from: 'preview' } })} />
        <AiButton title="Improve with AI" subtitle="Rewrite this CV with Gemini, you choose what to keep" onPress={() => router.push('/cv/ai')} />
        <Button title="Save as PDF" icon="download-outline" loading={exporting} onPress={exportPdf} />
        <Button title="Edit all answers" variant="secondary" icon="create-outline" onPress={() => router.push({ pathname: '/cv/edit', params: { from: 'preview' } })} />
      </Screen>
    );

  return (
    <>
      <TopBar title="CV preview" subtitle="Tap Edit on a section to change it" onBack={() => goBack('/cv')} />
      {body}
    </>
  );
}
