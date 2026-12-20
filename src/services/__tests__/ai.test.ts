import { AI_FALLBACK_ROUTE, AI_UNAVAILABLE_MESSAGE, AiUnavailableError } from '../../features/cv/aiFallback';
import { renderCvHtml } from '../../features/cv/html';
import { buildCv } from '../../features/cv/template';
import { emptyCvAnswers, type CvAnswers } from '../../features/cv/types';
import { suggestCvImprovements } from '../ai';

jest.mock('../firebase', () => ({ auth: { currentUser: { getIdToken: async () => 'test-token' } } }));
jest.mock('../config', () => ({ AI_SERVICE_URL: 'http://127.0.0.1:8000' }));

function studentCv(): CvAnswers {
  const a = emptyCvAnswers({ fullName: 'Ayesha Khan', email: 'l1f21bscs0001@ucp.edu.pk' });
  a.personal.summary = 'i am bscs final year student at ucp i like making mobile apps';
  a.skills = 'React Native, Firebase, Python';
  a.projects = [{ title: 'Campus bus tracker', tech: 'React Native, Firebase', description: 'made app that show where uni bus is. 200 students used it', link: '' }];
  a.experience = [{ role: 'Intern', organisation: 'Systems Ltd', start: 'Jun 2025', end: 'Aug 2025', description: 'fixed bugs and made new screens' }];
  return a;
}

const realFetch = globalThis.fetch;
let warn: jest.SpyInstance;
beforeEach(() => {
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  globalThis.fetch = realFetch;
  warn.mockRestore();
});

async function failureFrom(answers: CvAnswers, timeoutMs?: number): Promise<AiUnavailableError> {
  try {
    await suggestCvImprovements(answers, timeoutMs);
  } catch (e) {
    return e as AiUnavailableError;
  }
  throw new Error('expected the AI call to fail');
}

describe('AI fallback: the CV still works when AI is unavailable', () => {
  it('unreachable AI service: friendly message, detail only in the console, preview shows the template CV unchanged', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    const answers = studentCv();
    const before = JSON.stringify(answers);
    const templateCv = buildCv(studentCv());

    const err = await failureFrom(answers);
    expect(err).toBeInstanceOf(AiUnavailableError);
    expect(err.reason).toBe('unreachable');
    expect(err.message).toBe(AI_UNAVAILABLE_MESSAGE);
    expect(err.message).not.toMatch(/network|127\.0\.0\.1|fetch/i);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Network request failed'));

    // "Continue with my CV" goes to the normal preview...
    expect(AI_FALLBACK_ROUTE).toBe('/cv/preview');
    // ...which builds the CV from the same, untouched answers: identical to the template CV.
    expect(JSON.stringify(answers)).toBe(before);
    expect(buildCv(answers)).toEqual(templateCv);
    expect(renderCvHtml(buildCv(answers))).toBe(renderCvHtml(templateCv));
  });

  it('502 from the AI service gives the same fallback', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({}) });
    const err = await failureFrom(studentCv());
    expect(err.reason).toBe('bad-gateway');
    expect(err.message).toBe(AI_UNAVAILABLE_MESSAGE);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('HTTP 502'));
  });

  it('503 (Gemini busy) gives the same fallback', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({ detail: 'Gemini is busy' }) });
    const err = await failureFrom(studentCv());
    expect(err.message).toBe(AI_UNAVAILABLE_MESSAGE);
  });

  it('timeout gives the same fallback', async () => {
    globalThis.fetch = jest.fn(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))),
    ) as unknown as typeof fetch;
    const err = await failureFrom(studentCv(), 20);
    expect(err.reason).toBe('timeout');
    expect(err.message).toBe(AI_UNAVAILABLE_MESSAGE);
  });

  it('a malformed answer is treated as unavailable, not shown', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ oops: true }) });
    const err = await failureFrom(studentCv());
    expect(err.reason).toBe('rejected');
  });
});
