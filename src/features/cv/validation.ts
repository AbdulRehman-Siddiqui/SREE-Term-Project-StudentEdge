import { containsPhoneNumber } from '../posts/rules/phone';
import type { CvAnswers, CvSectionId } from './types';

/** Errors keyed by field path, e.g. "personal.fullName" or "education.0.degree". */
export type CvErrors = Record<string, string>;

const YEAR = /^(19|20)\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const req = 'Required.';

export function parseSkills(skills: string): string[] {
  const seen = new Set<string>();
  return skills
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
}

/** Required fields are checked before the CV is generated. */
export function validateCvAnswers(a: CvAnswers): CvErrors {
  const e: CvErrors = {};
  const p = a.personal;
  if (!p.fullName.trim()) e['personal.fullName'] = req;
  if (!p.email.trim()) e['personal.email'] = req;
  else if (!EMAIL.test(p.email.trim())) e['personal.email'] = 'Enter a valid email address.';
  if (!p.city.trim()) e['personal.city'] = req;

  if (a.education.length === 0) e['education'] = 'Add at least one education entry.';
  a.education.forEach((ed, i) => {
    if (!ed.institution.trim()) e[`education.${i}.institution`] = req;
    if (!ed.degree.trim()) e[`education.${i}.degree`] = req;
    if (!YEAR.test(ed.startYear.trim())) e[`education.${i}.startYear`] = 'Enter a year, e.g. 2021.';
    const end = ed.endYear.trim();
    if (!(YEAR.test(end) || /^present$/i.test(end))) e[`education.${i}.endYear`] = 'Enter a year or "Present".';
    else if (YEAR.test(end) && YEAR.test(ed.startYear.trim()) && Number(end) < Number(ed.startYear)) {
      e[`education.${i}.endYear`] = 'End year cannot be before the start year.';
    }
  });

  if (parseSkills(a.skills).length < 3) e['skills'] = 'Add at least 3 skills, separated by commas.';

  a.projects.forEach((pr, i) => {
    if (!pr.title.trim()) e[`projects.${i}.title`] = req;
    if (!pr.description.trim()) e[`projects.${i}.description`] = req;
  });
  a.experience.forEach((ex, i) => {
    if (!ex.role.trim()) e[`experience.${i}.role`] = req;
    if (!ex.organisation.trim()) e[`experience.${i}.organisation`] = req;
    if (!ex.start.trim()) e[`experience.${i}.start`] = req;
  });

  if (containsPhoneNumber(JSON.stringify(a))) e['personal.summary'] = e['personal.summary'] ?? 'Remove phone numbers from your CV.';
  return e;
}

export function sectionOfError(path: string): CvSectionId {
  return path.split('.')[0] as CvSectionId;
}

export function firstSectionWithErrors(errors: CvErrors, order: CvSectionId[]): CvSectionId | null {
  const sections = new Set(Object.keys(errors).map(sectionOfError));
  return order.find((s) => sections.has(s)) ?? null;
}
