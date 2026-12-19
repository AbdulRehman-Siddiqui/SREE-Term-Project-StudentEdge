import { containsPhoneNumber } from './phone';

export const TITLE_MIN = 5;
export const TITLE_MAX = 100;
export const DETAILS_MIN = 20;
export const DETAILS_MAX = 2000;

export interface PostDraft {
  type: 'referral' | 'mentorship' | null;
  title: string;
  details: string;
}
export type PostErrors = Partial<Record<keyof PostDraft, string>>;

export function validatePost(draft: PostDraft): PostErrors {
  const errors: PostErrors = {};
  const title = draft.title.trim();
  const details = draft.details.trim();
  if (draft.type !== 'referral' && draft.type !== 'mentorship') errors.type = 'Choose referral or mentorship.';
  if (!title) errors.title = 'Title is required.';
  else if (title.length < TITLE_MIN || title.length > TITLE_MAX) errors.title = `Title must be ${TITLE_MIN}–${TITLE_MAX} characters.`;
  if (!details) errors.details = 'Details are required.';
  else if (details.length < DETAILS_MIN || details.length > DETAILS_MAX) errors.details = `Details must be ${DETAILS_MIN}–${DETAILS_MAX} characters.`;
  const phoneMsg = 'Remove phone numbers. Students can contact you through Student-Edge.';
  if (!errors.title && containsPhoneNumber(title)) errors.title = phoneMsg;
  if (!errors.details && containsPhoneNumber(details)) errors.details = phoneMsg;
  return errors;
}
