import { validatePost } from '../rules/validatePost';

const ok = { type: 'referral' as const, title: 'SE role at Arbisoft', details: 'Two openings for fresh graduates in Lahore.' };

describe('post validation', () => {
  it('accepts a complete post', () => expect(validatePost(ok)).toEqual({}));
  it('requires type, title and details', () => {
    expect(validatePost({ type: null, title: '', details: ' ' })).toEqual({
      type: 'Choose referral or mentorship.',
      title: 'Title is required.',
      details: 'Details are required.',
    });
  });
  it('checks lengths', () => {
    expect(validatePost({ ...ok, title: 'Hi' }).title).toMatch(/5–100/);
    expect(validatePost({ ...ok, details: 'too short' }).details).toMatch(/20–2000/);
  });
  it('rejects phone numbers', () => {
    expect(validatePost({ ...ok, details: 'Call 0300-1234567 for the referral please' }).details).toMatch(/Remove phone numbers/);
  });
});
