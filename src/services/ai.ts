import { aiRequestFrom, type CvSuggestions } from '../features/cv/ai';
import { AI_TIMEOUT_MS, AiUnavailableError, reasonForStatus } from '../features/cv/aiFallback';
import type { CvAnswers } from '../features/cv/types';
import { AI_SERVICE_URL } from './config';
import { auth } from './firebase';

/**
 * Asks the local FastAPI AI service (Gemini, free tier) to reword the CV. Nothing is saved there.
 * Any failure (unreachable, timeout, 502, 503, ...) becomes an AiUnavailableError with one
 * friendly message; the technical detail is logged to the console only.
 */
export async function suggestCvImprovements(answers: CvAnswers, timeoutMs = AI_TIMEOUT_MS): Promise<CvSuggestions> {
  const fail = (reason: ConstructorParameters<typeof AiUnavailableError>[0], detail: string): never => {
    console.warn(`[AI] suggestions unavailable (${reason}): ${detail}`);
    throw new AiUnavailableError(reason, detail);
  };

  const user = auth.currentUser;
  if (!user) return fail('not-signed-in', 'no Firebase user');
  const token = await user.getIdToken();

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${AI_SERVICE_URL}/cv/suggest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(aiRequestFrom(answers)),
      signal: controller.signal,
    });
  } catch (e) {
    return timedOut ? fail('timeout', `no answer from ${AI_SERVICE_URL} after ${timeoutMs} ms`) : fail('unreachable', `${AI_SERVICE_URL}: ${(e as Error)?.message ?? e}`);
  } finally {
    clearTimeout(timer);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) return fail(reasonForStatus(res.status), `HTTP ${res.status}: ${typeof body.detail === 'string' ? body.detail : 'no detail'}`);
  if (!body || typeof body.summary !== 'string' || !Array.isArray(body.projects) || !Array.isArray(body.experience)) {
    return fail('rejected', 'unexpected response shape');
  }
  return { tips: [], ...body } as CvSuggestions;
}
