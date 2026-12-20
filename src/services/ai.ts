import { aiRequestFrom, type CvSuggestions } from '../features/cv/ai';
import type { CvAnswers } from '../features/cv/types';
import { AI_SERVICE_URL } from './config';
import { UserFacingError } from './errors';
import { auth } from './firebase';

/** Asks the local FastAPI AI service (Gemini, free tier) to reword the CV. Nothing is saved there. */
export async function suggestCvImprovements(answers: CvAnswers): Promise<CvSuggestions> {
  const user = auth.currentUser;
  if (!user) throw new UserFacingError('Sign in again to use AI suggestions.');
  const token = await user.getIdToken();
  let res: Response;
  try {
    res = await fetch(`${AI_SERVICE_URL}/cv/suggest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(aiRequestFrom(answers)),
    });
  } catch {
    throw new UserFacingError('Could not reach the AI service. Make sure it is running on your computer.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new UserFacingError(typeof body.detail === 'string' ? body.detail : 'AI suggestions failed. Try again.');
  return body as CvSuggestions;
}
