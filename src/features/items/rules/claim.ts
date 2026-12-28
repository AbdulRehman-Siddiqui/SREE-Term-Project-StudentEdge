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

/** What the person sees after responding. */
export function responseSentMessage(reporterName: string, type: ResponseType): string {
  return type === 'found'
    ? `${reporterName} will see that you found it and can email you.`
    : `${reporterName} will see that it is yours and can email you.`;
}

export type ResponseCounts = Partial<Record<ResponseType, number>>;

/** Number of responses of each type, by item id. */
export function countResponsesByItem(responses: { itemId: string; type: ResponseType }[]): Record<string, ResponseCounts> {
  const byItem: Record<string, ResponseCounts> = {};
  for (const { itemId, type } of responses) {
    const counts = (byItem[itemId] ??= {});
    counts[type] = (counts[type] ?? 0) + 1;
  }
  return byItem;
}

export function responseCountLabel(counts: ResponseCounts): string | null {
  const parts: string[] = [];
  if (counts.found) parts.push(`${counts.found} found it`);
  if (counts.mine) parts.push(`${counts.mine} say it is theirs`);
  return parts.length ? parts.join(' · ') : null;
}
