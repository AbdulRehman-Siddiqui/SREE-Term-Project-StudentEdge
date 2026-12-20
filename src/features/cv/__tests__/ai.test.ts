import { aiRequestFrom, applyChanges, hasTextToImprove, listChanges, type CvSuggestions } from '../ai';
import { emptyCvAnswers, type CvAnswers } from '../types';

function cv(): CvAnswers {
  const a = emptyCvAnswers({ fullName: 'Ali', email: 'ali@example.com' });
  a.personal.summary = 'i like apps';
  a.projects = [
    { title: 'Bus', tech: 'React Native', description: 'made bus app', link: '' },
    { title: 'Empty', tech: '', description: '', link: '' },
  ];
  a.experience = [{ role: 'Intern', organisation: 'Systems', start: '2024', end: '2024', description: 'fixed bugs' }];
  return a;
}

const s: CvSuggestions = {
  summary: 'Student who builds mobile apps.',
  projects: ['Built a bus tracking app', 'Invented text'],
  experience: ['fixed   bugs'],
  tips: [],
};

describe('AI CV suggestions', () => {
  it('sends no contact details to the AI service', () => {
    const req = JSON.stringify(aiRequestFrom(cv()));
    expect(req).not.toContain('ali@example.com');
    expect(req).not.toContain('Ali');
  });

  it('lists only real changes (skips empty originals and unchanged text)', () => {
    const ids = listChanges(cv(), s).map((c) => c.id);
    expect(ids).toEqual(['summary', 'project:0']);
  });

  it('applies only accepted changes and does not modify the input', () => {
    const a = cv();
    const changes = listChanges(a, s);
    const next = applyChanges(a, changes, new Set(['project:0']));
    expect(next.projects[0].description).toBe('Built a bus tracking app');
    expect(next.personal.summary).toBe('i like apps');
    expect(a.projects[0].description).toBe('made bus app');
  });

  it('ignores rewrites that only change punctuation or line breaks', () => {
    const a = cv();
    a.personal.summary = 'Built apps\nShipped them';
    expect(listChanges(a, { ...s, summary: 'Built apps. Shipped them.' }).map((c) => c.id)).not.toContain('summary');
  });

  it('knows when there is nothing to improve', () => {
    expect(hasTextToImprove(emptyCvAnswers())).toBe(false);
    expect(hasTextToImprove(cv())).toBe(true);
  });
});
