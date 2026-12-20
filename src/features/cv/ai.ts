import type { CvAnswers } from './types';

/** What the AI service returns: reworded text only, same order and count as the student's entries. */
export interface CvSuggestions {
  summary: string;
  projects: string[];
  experience: string[];
  tips: string[];
}

/** One field the AI suggests changing, shown to the student as before / after. */
export interface CvChange {
  id: string; // 'summary' | 'project:0' | 'experience:2'
  label: string;
  before: string;
  after: string;
}

/** The part of the CV sent to the AI service. Contact details are never sent. */
export function aiRequestFrom(a: CvAnswers) {
  return {
    summary: a.personal.summary,
    degree: a.education[0]?.degree ?? '',
    education: a.education.map((e) => ({ degree: e.degree, institution: e.institution, years: [e.startYear, e.endYear].filter(Boolean).join(' – ') })),
    skills: a.skills,
    projects: a.projects.map((p) => ({ title: p.title, tech: p.tech, description: p.description })),
    experience: a.experience.map((e) => ({ role: e.role, organisation: e.organisation, dates: [e.start, e.end].filter(Boolean).join(' – '), description: e.description })),
  };
}

export function hasTextToImprove(a: CvAnswers): boolean {
  return !!a.personal.summary.trim() || a.projects.some((p) => p.description.trim()) || a.experience.some((e) => e.description.trim());
}

/** Same words, ignoring spacing, line breaks, punctuation and case. */
const words = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const same = (x: string, y: string) => words(x) === words(y);

/** Only real changes: empty or unchanged suggestions are left out. */
export function listChanges(a: CvAnswers, s: CvSuggestions): CvChange[] {
  const out: CvChange[] = [];
  const add = (id: string, label: string, before: string, after: string | undefined) => {
    if (after && after.trim() && before.trim() && !same(before, after)) out.push({ id, label, before, after: after.trim() });
  };
  add('summary', 'Summary', a.personal.summary, s.summary);
  a.projects.forEach((p, i) => add(`project:${i}`, `Project · ${p.title || `#${i + 1}`}`, p.description, s.projects[i]));
  a.experience.forEach((e, i) =>
    add(`experience:${i}`, `Experience · ${[e.role, e.organisation].filter(Boolean).join(', ') || `#${i + 1}`}`, e.description, s.experience[i]),
  );
  return out;
}

/** Pure: returns new answers with only the accepted changes applied. The input is not modified. */
export function applyChanges(a: CvAnswers, changes: CvChange[], accepted: ReadonlySet<string>): CvAnswers {
  const next: CvAnswers = {
    ...a,
    personal: { ...a.personal },
    projects: a.projects.map((p) => ({ ...p })),
    experience: a.experience.map((e) => ({ ...e })),
  };
  for (const c of changes) {
    if (!accepted.has(c.id)) continue;
    const [kind, idx] = c.id.split(':');
    const i = Number(idx);
    if (kind === 'summary') next.personal.summary = c.after;
    else if (kind === 'project' && next.projects[i]) next.projects[i].description = c.after;
    else if (kind === 'experience' && next.experience[i]) next.experience[i].description = c.after;
  }
  return next;
}
