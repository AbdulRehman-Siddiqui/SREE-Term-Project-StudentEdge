import { useState } from 'react';
import { useToast } from '../../components';
import { friendlyError } from '../../services/errors';
import { markItemResolved } from '../../services/items';
import type { Item } from './types';

/** Marking an item resolved: ask first, then save. */
export function useResolveItem() {
  const toast = useToast();
  const [item, setItem] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    if (!item) return;
    setBusy(true);
    try {
      await markItemResolved(item.id);
      toast('Marked as resolved. Thank you!', 'success');
      setItem(null);
    } catch (e) {
      toast(friendlyError(e, 'Could not update the item.'), 'error');
    } finally {
      setBusy(false);
    }
  }

  return { asking: item !== null, busy, ask: setItem, cancel: () => setItem(null), confirm };
}
