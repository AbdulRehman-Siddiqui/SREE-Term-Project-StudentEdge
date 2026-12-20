// Seeds a clean sample CV (no typos) for the dev "Student" account in the Firestore emulator,
// written in plain student wording (correct but unpolished) so "Improve with AI" has something to polish.
// Usage: node scripts/screenshots/seed-phase2-cv.mjs [projectId]   (emulator only, never the real project)
const project = process.argv[2] || 'demo-studentedge';
const FS = `http://127.0.0.1:8080/v1/projects/${project}/databases/(default)/documents`;
const H = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };

const users = await (await fetch(`${FS}/users?pageSize=100`, { headers: H })).json();
const student = (users.documents || []).find((d) => d.fields.email?.stringValue === 'l1f21bscs0001@ucp.edu.pk');
if (!student) {
  console.error('Sign in once as the dev "Student" so its profile exists, then run this again.');
  process.exit(1);
}
const uid = student.name.split('/').pop();
const s = (v) => ({ stringValue: v });
const map = (o) => ({ mapValue: { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, s(v)])) } });
const arr = (xs) => ({ arrayValue: { values: xs.map(map) } });
const answers = {
  personal: map({
    fullName: student.fields.displayName?.stringValue || 'Ayesha Khan',
    email: 'l1f21bscs0001@ucp.edu.pk',
    city: 'Lahore',
    linkedin: 'linkedin.com/in/ayesha-khan',
    github: 'github.com/ayesha-khan',
    summary: 'Final-year BS Computer Science student at UCP. I like building mobile apps and backend services. I want a junior developer role.',
  }),
  education: arr([{ institution: 'University of Central Punjab', degree: 'BS Computer Science', startYear: '2022', endYear: '2026', grade: 'CGPA 3.4' }]),
  skills: s('React Native, TypeScript, Firebase, Python, FastAPI, SQL, Git'),
  projects: arr([
    { title: 'Campus Bus Tracker', tech: 'React Native, Firebase', description: 'Made an app that shows where the university bus is on a live map. 200 students used it in the first month.', link: 'github.com/ayesha-khan/bus-tracker' },
    { title: 'Library Seat Finder', tech: 'Python, FastAPI, SQLite', description: 'Made a web app that shows free library seats using data from door sensors.', link: '' },
  ]),
  experience: arr([{ role: 'Software Engineering Intern', organisation: 'Systems Ltd', start: 'Jun 2025', end: 'Aug 2025', description: 'Worked on a Flutter app for a bank. Fixed bugs and built two new screens.' }]),
};
const r = await fetch(`${FS}/cvs/${uid}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { answers: { mapValue: { fields: answers } }, updatedAt: { timestampValue: new Date().toISOString() } } }) });
console.log(r.ok ? `Seeded clean CV for ${uid}` : `Failed: HTTP ${r.status}`);
