// STUD-12 screenshots after the moderation-service refactor: report screen, admin reports with a
// user at 3 distinct reporters, and the dismiss confirmation. Also exercises the refactored
// Cloud Functions: a duplicate report is refused, and a real dismissal succeeds.
// Needs the seeded emulators (SEED_PROJECT=... seed scripts) and the app with Auth emulated.
// Usage: node scripts/screenshots/capture-phase2-moderation.mjs '{"hina":"<uid>","usman":"<uid>"}' [appUrl]
import { chromium } from 'playwright';
const ids = JSON.parse(process.argv[2]);
const APP = process.argv[3] || 'http://localhost:8081';
const OUT = 'docs/screenshots/phase2';
const b = await chromium.launch();
async function as(label) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(APP);
  await p.getByRole('button', { name: label, exact: true }).first().click({ timeout: 120000 });
  await p.getByText('Alumni feed').first().waitFor({ timeout: 60000 });
  return p;
}
const shot = async (p, n) => {
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${n}.png` });
  console.log('saved', n);
};

// Report screen (student reports Usman), filled in.
let p = await as('Student');
await p.goto(`${APP}/report/${ids.usman}?name=${encodeURIComponent('Usman Tariq')}`);
await p.getByText('Reason').first().waitFor({ timeout: 30000 });
await p.getByText('Fake referral or offer', { exact: true }).first().click();
await p.getByRole('textbox').first().fill('The referral link asks students to pay a registration fee.');
await shot(p, '20-report-user-screen');
// Ayesha already reported Hina in the seed: the service must refuse a second report.
await p.goto(`${APP}/report/${ids.hina}?name=${encodeURIComponent('Hina Raza')}`);
await p.getByText('Spam', { exact: true }).first().click({ timeout: 30000 });
await p.getByRole('button', { name: 'Send report' }).click();
await p.getByText('You have already reported this user').first().waitFor({ timeout: 30000 });
await shot(p, '21-report-duplicate-refused');
await p.context().close();

// Admin: Hina at 3 distinct reporters, then the dismiss confirmation, then dismissed.
p = await as('Admin');
await p.goto(`${APP}/moderation`);
await p.getByText('Hina Raza').first().waitFor({ timeout: 30000 });
await p.getByText('3 distinct reporters').first().waitFor({ timeout: 30000 });
await shot(p, '22-admin-reports-3-reporters');
await p.getByRole('button', { name: 'Dismiss report' }).first().click();
await p.getByText('Dismiss this report?').first().waitFor({ timeout: 10000 });
await shot(p, '23-dismiss-confirmation');
await p.getByRole('button', { name: 'Dismiss', exact: true }).last().click();
await p.getByText('Report dismissed.').first().waitFor({ timeout: 30000 });
await shot(p, '24-report-dismissed');
await b.close();
