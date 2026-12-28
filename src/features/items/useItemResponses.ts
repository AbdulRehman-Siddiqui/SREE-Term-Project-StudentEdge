import { useEffect, useState } from 'react';
import { useToast } from '../../components';
import { friendlyError } from '../../services/errors';
import { respondToItem, subscribeToMyItemResponses, subscribeToResponsesForReporter, withdrawItemResponse } from '../../services/items';
import type { UserProfile } from '../auth/types';
import { RESPONSE_LABELS, countResponsesByItem, responseKey, responseSentMessage, type ResponseCounts, type ResponseType } from './rules/claim';
import type { Item } from './types';

const ignoreError = () => {}; // the list still works without response data

/** This person's own responses, and how many responses their reports have. */
export function useItemResponses(profile: UserProfile) {
  const toast = useToast();
  const [responded, setResponded] = useState<Set<string>>(new Set());
  const [counts, setCounts] = useState<Record<string, ResponseCounts>>({});
  const [responding, setResponding] = useState<string | null>(null);

  useEffect(() => subscribeToMyItemResponses(profile.uid, setResponded, ignoreError), [profile.uid]);
  useEffect(() => subscribeToResponsesForReporter(profile.uid, (list) => setCounts(countResponsesByItem(list)), ignoreError), [profile.uid]);

  /** Sends the response, or withdraws it when it was already sent. */
  async function toggle(item: Item, type: ResponseType) {
    const key = responseKey(item.id, type);
    setResponding(key);
    try {
      if (responded.has(key)) {
        await withdrawItemResponse(item.id, profile.uid, type);
        toast('Response withdrawn.', 'info');
      } else {
        await respondToItem(profile, item, type);
        toast(responseSentMessage(item.reporterName, type), 'success');
      }
    } catch (e) {
      toast(friendlyError(e, `Could not save "${RESPONSE_LABELS[type].action}". Please try again.`), 'error');
    } finally {
      setResponding(null);
    }
  }

  return { responded, counts, responding, toggle };
}

export type ItemResponses = ReturnType<typeof useItemResponses>;
