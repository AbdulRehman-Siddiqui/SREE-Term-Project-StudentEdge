import { useState } from 'react';
import { AppText, Button, Card, goBack, Input, Screen, SegmentedControl, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { DETAILS_MAX, TITLE_MAX, validatePost, type PostDraft, type PostErrors } from '../../../features/posts/rules/validatePost';
import type { PostType } from '../../../features/posts/types';
import { friendlyError } from '../../../services/errors';
import { createPost } from '../../../services/posts';

export default function NewPostScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [draft, setDraft] = useState<PostDraft>({ type: null, title: '', details: '' });
  const [errors, setErrors] = useState<PostErrors>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (profile.role !== 'alumnus') {
    return (
      <>
        <TopBar title="New post" onBack={() => goBack()} />
        <Screen scroll>
          <AppText color="textMuted">Only alumni can post referral and mentorship offers.</AppText>
        </Screen>
      </>
    );
  }

  async function submit() {
    const e = validatePost(draft);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError(null);
    try {
      await createPost(profile, { type: draft.type!, title: draft.title, details: draft.details });
      toast('Your post is live in the feed.', 'success');
      goBack();
    } catch (err) {
      setError(friendlyError(err, 'Could not publish your post.'));
      setBusy(false);
    }
  }

  return (
    <>
      <TopBar title="New post" subtitle="Share a referral or mentorship offer" onBack={() => goBack()} />
      <Screen scroll>
        <Card>
          <AppText variant="label">Type *</AppText>
          <SegmentedControl<PostType>
            accessibilityLabel="Post type"
            value={draft.type}
            onChange={(type) => setDraft({ ...draft, type })}
            options={[
              { value: 'referral', label: 'Referral' },
              { value: 'mentorship', label: 'Mentorship' },
            ]}
          />
          {errors.type ? <AppText variant="caption" color="danger">{errors.type}</AppText> : null}
          <Input label="Title" required value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} error={errors.title} maxLength={TITLE_MAX} />
          <Input
            label="Details"
            required
            multiline
            value={draft.details}
            onChangeText={(details) => setDraft({ ...draft, details })}
            error={errors.details}
            maxLength={DETAILS_MAX}
            helper="Company, role, eligibility and how students should reach you. No phone numbers."
          />
          {error ? <AppText color="danger" accessibilityRole="alert">{error}</AppText> : null}
          <Button title="Publish" icon="send-outline" loading={busy} onPress={submit} />
        </Card>
      </Screen>
    </>
  );
}
