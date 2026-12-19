import type { ItemKind } from './rules/validateItem';

export type { ItemKind };
export type ItemStatus = 'open' | 'resolved';

/** items/{id}: a lost or found report with a photo. */
export interface Item {
  id: string;
  reporterId: string;
  reporterName: string;
  kind: ItemKind;
  description: string;
  location: string;
  photoUrl: string;
  status: ItemStatus;
  createdAt: number;
}
