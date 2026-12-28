/** "I found this" and "This is mine" are separate responses; anyone may send either or both. */
export type ResponseType = 'found' | 'mine';
export const RESPONSE_TYPES: ResponseType[] = ['found', 'mine'];

/** itemResponses/{itemId}_{uid}_{type}: one of each type per person per item. */
export function responseId(itemId: string, uid: string, type: ResponseType): string {
  return `${itemId}_${uid}_${type}`;
}

/** Marks an item this person has already responded to, one key per response type. */
export function responseKey(itemId: string, type: ResponseType): string {
  return `${itemId}_${type}`;
}

export const RESPONSE_LABELS: Record<ResponseType, { action: string; done: string; inbox: string; chip: string }> = {
  found: { action: 'I found this', done: 'You found this · undo', inbox: 'found it', chip: 'Found it' },
  mine: { action: 'This is mine', done: 'Marked as yours · undo', inbox: 'says it is theirs', chip: 'Owner' },
};

/** Returns why this person cannot respond, or null. Only open items, never your own. */
export function responseBlocker(uid: string, item: { reporterId: string; status: 'open' | 'resolved' }): string | null {
  if (item.reporterId === uid) return 'This is your own report.';
  if (item.status !== 'open') return 'This item has already been returned.';
  return null;
}

export function responseCountLabel(counts: Partial<Record<ResponseType, number>>): string | null {
  const parts: string[] = [];
  if (counts.found) parts.push(`${counts.found} found it`);
  if (counts.mine) parts.push(`${counts.mine} say it is theirs`);
  return parts.length ? parts.join(' · ') : null;
}
