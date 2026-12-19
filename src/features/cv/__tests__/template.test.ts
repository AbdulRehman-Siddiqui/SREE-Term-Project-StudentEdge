import { buildCv, TEMPLATE_SECTION_ORDER } from '../template';
import { emptyCvAnswers, type CvAnswers } from '../types';
import { firstSectionWithErrors, parseSkills, validateCvAnswers } from '../validation';

function sample(): CvAnswers {
  return {
    personal: {
      fullName: '  Ayesha   Khan ',
      email: 'ayesha.khan@example.com',
      city: 'Lahore',
      linkedin: 'linkedin.com/in/ayeshakhan',
      github: '',
      summary: 'Final-year CS student who likes building mobile apps.',
    },
    education: [
      { institution: 'Punjab College', degree: 'FSc Pre-Engineering', startYear: '2019', endYear: '2021', grade: 'A+' },
      { institution: 'University of Central Punjab', degree: 'BS Computer Science', startYear: '2021', endYear: 'present', grade: 'CGPA 3.6' },
    ],
    skills: 'TypeScript, React Native, Firebase, typescript, SQL',
    projects: [{ title: 'Student-Edge', tech: 'Expo, Firebase', description: '- Built the feed.\n- Wrote unit tests.', link: '' }],
    experience: [
      { role: 'Intern', organisation: 'Arbisoft', start: 'Jun 2024', end: 'Aug 2024', description: 'Worked on dashboards. Fixed bugs.' },
      { role: 'Teaching Assistant', organisation: 'UCP', start: 'Sep 2024', end: '', description: '' },
    ],
  };
}

describe('CV template', () => {
  it('builds the fixed section order and omits nothing that was filled', () => {
    const cv = buildCv(sample());
    expect(cv.sections.map((s) => s.key)).toEqual(TEMPLATE_SECTION_ORDER);
    expect(cv.name).toBe('Ayesha Khan');
    expect(cv.contact).toEqual(['ayesha.khan@example.com', 'Lahore', 'linkedin.com/in/ayeshakhan']);
  });

  it('lists education newest first and formats "Present"', () => {
    const edu = buildCv(sample()).sections.find((s) => s.key === 'education')!;
    expect(edu.items[0]).toEqual({ heading: 'BS Computer Science', subheading: 'University of Central Punjab', meta: '2021 – Present', bullets: ['Grade: CGPA 3.6'] });
    expect(edu.items[1]!.heading).toBe('FSc Pre-Engineering');
  });

  it('treats a missing end date as a current role and lists it first', () => {
    const exp = buildCv(sample()).sections.find((s) => s.key === 'experience')!;
    expect(exp.items[0]).toMatchObject({ heading: 'Teaching Assistant', meta: 'Sep 2024 – Present', bullets: [] });
    expect(exp.items[1]!.bullets).toEqual(['Worked on dashboards.', 'Fixed bugs.']);
  });

  it('turns dash lists into bullets and de-duplicates skills', () => {
    const cv = buildCv(sample());
    expect(cv.sections.find((s) => s.key === 'projects')!.items[0]).toEqual({
      heading: 'Student-Edge',
      subheading: 'Expo, Firebase',
      meta: undefined,
      bullets: ['Built the feed.', 'Wrote unit tests.'],
    });
    expect(cv.sections.find((s) => s.key === 'skills')!.items[0]!.bullets).toEqual(['TypeScript · React Native · Firebase · SQL']);
  });

  it('leaves out empty optional sections', () => {
    const a = sample();
    a.personal.summary = '';
    a.projects = [];
    a.experience = [];
    expect(buildCv(a).sections.map((s) => s.key)).toEqual(['education', 'skills']);
  });

  it('never includes phone numbers', () => {
    const a = sample();
    a.personal.summary = 'Reach me at 0300-1234567.';
    expect(JSON.stringify(buildCv(a))).not.toMatch(/0300/);
  });

  it('is pure: same input, same output, input untouched', () => {
    const a = sample();
    const before = JSON.stringify(a);
    expect(buildCv(a)).toEqual(buildCv(a));
    expect(JSON.stringify(a)).toBe(before);
  });
});

describe('CV form validation', () => {
  it('accepts a complete form', () => expect(validateCvAnswers(sample())).toEqual({}));

  it('reports required fields before generating', () => {
    const e = validateCvAnswers(emptyCvAnswers());
    expect(e).toMatchObject({
      'personal.fullName': 'Required.',
      'personal.email': 'Required.',
      'education.0.degree': 'Required.',
      'education.0.startYear': 'Enter a year, e.g. 2021.',
      skills: 'Add at least 3 skills, separated by commas.',
    });
    expect(firstSectionWithErrors(e, ['personal', 'education', 'skills', 'projects', 'experience'])).toBe('personal');
  });

  it('checks entries in optional sections only when added', () => {
    const a = sample();
    a.projects.push({ title: '', tech: '', description: '', link: '' });
    expect(validateCvAnswers(a)).toEqual({ 'projects.1.title': 'Required.', 'projects.1.description': 'Required.' });
  });

  it('rejects end year before start year and phone numbers', () => {
    const a = sample();
    a.education[0]!.endYear = '2018';
    a.personal.summary = 'Call 03001234567';
    const e = validateCvAnswers(a);
    expect(e['education.0.endYear']).toMatch(/before the start/);
    expect(e['personal.summary']).toMatch(/phone/);
  });

  it('parses skills', () => expect(parseSkills('a, b,\nc, A')).toEqual(['a', 'b', 'c']));
});
