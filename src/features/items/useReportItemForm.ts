import { useState } from 'react';
import { goBack, useToast } from '../../components';
import { friendlyError } from '../../services/errors';
import { reportItem } from '../../services/items';
import { pickPhoto, type PhotoSource } from '../../services/photos';
import type { UserProfile } from '../auth/types';
import { isItemKind, validateItem, type ItemDraft, type ItemErrors } from './rules/validateItem';

/** State and actions of the report form: edit the draft, choose a photo, check and save. */
export function useReportItemForm(profile: UserProfile, initialKind?: string) {
  const toast = useToast();
  const [draft, setDraft] = useState<ItemDraft>({ kind: isItemKind(initialKind) ? initialKind : null, description: '', location: '', photoUri: null });
  const [errors, setErrors] = useState<ItemErrors>({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const update = (changes: Partial<ItemDraft>) => setDraft((d) => ({ ...d, ...changes }));

  async function choosePhoto(source: PhotoSource) {
    try {
      const uri = await pickPhoto(source);
      if (uri) update({ photoUri: uri });
    } catch (e) {
      toast(friendlyError(e, 'Could not open the camera or gallery.'), 'error');
    }
  }

  async function submit() {
    const found = validateItem(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setSaveError(null);
    try {
      await reportItem(profile, { kind: draft.kind!, description: draft.description, location: draft.location, photoUri: draft.photoUri! });
      toast('Reported. It is now listed as open.', 'success');
      goBack('/items');
    } catch (e) {
      setSaveError(friendlyError(e, 'Could not upload your report. Please try again.'));
      setBusy(false);
    }
  }

  return { draft, errors, busy, saveError, update, choosePhoto, submit };
}
