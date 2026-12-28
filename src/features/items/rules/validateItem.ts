import type { Role } from '../../auth/rules/role';
import { containsPhoneNumber } from '../../posts/rules/phone';

export type ItemKind = 'lost' | 'found';

export function isItemKind(value: unknown): value is ItemKind {
  return value === 'lost' || value === 'found';
}

/** Lost & Found reports are for students and faculty (also enforced in firestore.rules). */
export function canReportItems(role: Role): boolean {
  return role === 'student' || role === 'faculty';
}

export interface ItemDraft {
  kind: ItemKind | null;
  description: string;
  location: string;
  photoUri: string | null;
}
export type ItemErrors = Partial<Record<keyof ItemDraft, string>>;

export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 500;
export const LOCATION_MAX = 100;

/** Kind, description, location and photo are all required. */
export function validateItem(d: ItemDraft): ItemErrors {
  const e: ItemErrors = {};
  const description = d.description.trim();
  const location = d.location.trim();
  if (!isItemKind(d.kind)) e.kind = 'Choose lost or found.';
  if (!description) e.description = 'Description is required.';
  else if (description.length < DESCRIPTION_MIN) e.description = `Add a bit more detail (at least ${DESCRIPTION_MIN} characters).`;
  else if (description.length > DESCRIPTION_MAX) e.description = `Keep it under ${DESCRIPTION_MAX} characters.`;
  else if (containsPhoneNumber(description)) e.description = 'Remove phone numbers. People can find you through Student-Edge.';
  if (!location) e.location = 'Location is required.';
  else if (location.length > LOCATION_MAX) e.location = `Keep it under ${LOCATION_MAX} characters.`;
  if (!d.photoUri) e.photoUri = 'A photo is required.';
  return e;
}
