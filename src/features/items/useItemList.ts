import { useEffect, useState } from 'react';
import { friendlyError } from '../../services/errors';
import { subscribeToItems } from '../../services/items';
import type { Item, ItemStatus } from './types';

/** The live list of open or resolved items. `items` is null while loading. */
export function useItemList() {
  const [status, setStatus] = useState<ItemStatus>('open');
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(
    () =>
      subscribeToItems(
        status,
        (list) => {
          setItems(list);
          setError(null);
        },
        (e) => setError(friendlyError(e, 'Could not load lost and found items.')),
      ),
    [status, attempt],
  );

  function changeStatus(next: ItemStatus) {
    setItems(null);
    setStatus(next);
  }

  function retry() {
    setError(null);
    setAttempt((a) => a + 1);
  }

  return { status, items, error, changeStatus, retry };
}
