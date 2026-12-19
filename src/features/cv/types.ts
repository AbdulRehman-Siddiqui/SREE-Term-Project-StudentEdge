/** Answers from the guided CV form (cvs/{uid}.answers). There is deliberately no phone field. */
export interface CvAnswers {
  personal: {
    fullName: string;
    email: string;
    city: string;
    linkedin: string;
    github: string;
    summary: string;
  };
  education: EducationEntry[];
  skills: string; // comma separated
  projects: ProjectEntry[];
  experience: ExperienceEntry[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  startYear: string;
  endYear: string; // year or "Present"
  grade: string;
}

export interface ProjectEntry {
  title: string;
  tech: string;
  description: string;
  link: string;
}

export interface ExperienceEntry {
  role: string;
  organisation: string;
  start: string;
  end: string;
  description: string;
}

export type CvSectionId = 'personal' | 'education' | 'skills' | 'projects' | 'experience';
export const CV_SECTIONS: { id: CvSectionId; title: string }[] = [
  { id: 'personal', title: 'Personal details' },
  { id: 'education', title: 'Education' },
  { id: 'skills', title: 'Skills' },
  { id: 'projects', title: 'Projects' },
  { id: 'experience', title: 'Experience' },
];

export const emptyEducation = (): EducationEntry => ({ institution: '', degree: '', startYear: '', endYear: '', grade: '' });
export const emptyProject = (): ProjectEntry => ({ title: '', tech: '', description: '', link: '' });
export const emptyExperience = (): ExperienceEntry => ({ role: '', organisation: '', start: '', end: '', description: '' });

export function emptyCvAnswers(defaults: { fullName?: string; email?: string } = {}): CvAnswers {
  return {
    personal: { fullName: defaults.fullName ?? '', email: defaults.email ?? '', city: 'Lahore', linkedin: '', github: '', summary: '' },
    education: [{ ...emptyEducation(), institution: 'University of Central Punjab' }],
    skills: '',
    projects: [],
    experience: [],
  };
}
