import type { ResponseType } from './rules/claim';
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

/** itemResponses/{itemId}_{uid}_{type}: someone found the item ("found") or says it is theirs ("mine"). Contact is by email only. */
export interface ItemResponse {
  id: string;
  type: ResponseType;
  itemId: string;
  itemKind: ItemKind;
  itemDescription: string;
  reporterId: string;
  responderId: string;
  responderName: string;
  responderEmail: string;
  createdAt: number;
}
