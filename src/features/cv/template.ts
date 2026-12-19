import { redactPhoneNumbers } from '../posts/rules/phone';
import type { CvAnswers } from './types';
import { parseSkills } from './validation';

/**
 * The one fixed, ATS-friendly Student-Edge CV template (no AI).
 * Pure function: form answers in, CV sections out. The preview screen and the PDF export
 * both render this structure, so they always match.
 *
 * ATS-friendly choices: single column, standard headings, reverse-chronological entries,
 * plain text (no tables, icons or images), contact details as text, phone numbers never included.
 */
export interface CvItem {
  heading: string;
  subheading?: string;
  meta?: string; // dates
  bullets: string[];
}

export type CvSectionKey = 'summary' | 'education' | 'experience' | 'projects' | 'skills';

export interface CvSection {
  key: CvSectionKey;
  title: string;
  items: CvItem[];
}

export interface CvDocument {
  name: string;
  contact: string[];
  sections: CvSection[];
}

export const TEMPLATE_SECTION_ORDER: CvSectionKey[] = ['summary', 'education', 'experience', 'projects', 'skills'];

const clean = (s: string) => redactPhoneNumbers(s.trim().replace(/\s+/g, ' '));

function bullets(text: string): string[] {
  return text
    .split(/\n|(?<=\.)\s+(?=[A-Z])/)
    .map((l) => clean(l.replace(/^[-•*]\s*/, '')))
    .filter(Boolean);
}

function range(start: string, end: string): string {
  const s = start.trim();
  const e = end.trim();
  if (!s && !e) return '';
  if (!e) return s;
  return `${s} – ${/^present$/i.test(e) ? 'Present' : e}`;
}

/** Sort key for reverse-chronological order: ongoing ("Present" or no end) first, then by end year. */
function recency(end: string, start: string): number {
  if (!end.trim() || /^present$/i.test(end.trim())) return 99999;
  const y = Number((end.match(/\d{4}/) ?? start.match(/\d{4}/) ?? ['0'])[0]);
  return y;
}

export function buildCv(a: CvAnswers): CvDocument {
  const p = a.personal;
  const contact = [p.email, p.city, p.linkedin, p.github].map(clean).filter(Boolean);

  const sections: CvSection[] = [];

  if (p.summary.trim()) {
    sections.push({ key: 'summary', title: 'Summary', items: [{ heading: '', bullets: [clean(p.summary)] }] });
  }

  const education = [...a.education]
    .sort((x, y) => recency(y.endYear, y.startYear) - recency(x.endYear, x.startYear))
    .map((ed) => ({
      heading: clean(ed.degree),
      subheading: clean(ed.institution),
      meta: range(ed.startYear, ed.endYear),
      bullets: ed.grade.trim() ? [`Grade: ${clean(ed.grade)}`] : [],
    }));
  if (education.length) sections.push({ key: 'education', title: 'Education', items: education });

  const experience = [...a.experience]
    .sort((x, y) => recency(y.end, y.start) - recency(x.end, x.start))
    .map((ex) => ({
      heading: clean(ex.role),
      subheading: clean(ex.organisation),
      meta: range(ex.start, ex.end || 'Present'),
      bullets: bullets(ex.description),
    }));
  if (experience.length) sections.push({ key: 'experience', title: 'Experience', items: experience });

  const projects = a.projects.map((pr) => ({
    heading: clean(pr.title),
    subheading: pr.tech.trim() ? clean(pr.tech) : undefined,
    meta: pr.link.trim() ? clean(pr.link) : undefined,
    bullets: bullets(pr.description),
  }));
  if (projects.length) sections.push({ key: 'projects', title: 'Projects', items: projects });

  const skills = parseSkills(a.skills).map(clean);
  if (skills.length) sections.push({ key: 'skills', title: 'Skills', items: [{ heading: '', bullets: [skills.join(' · ')] }] });

  return { name: clean(p.fullName), contact, sections };
}
