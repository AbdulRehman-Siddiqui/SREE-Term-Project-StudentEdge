// Drives the Expo web build (http://localhost:8081) with Playwright at a 360x800 phone viewport
// and saves one PNG per screen to docs/screenshots/. Needs the emulators running and both seed
// scripts run first. Usage: node scripts/screenshots/capture.mjs '{"hina":"<uid>","usman":"<uid>"}'
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.APP_URL ?? 'http://localhost:8081';
const OUT = 'docs/screenshots';
const ids = JSON.parse(process.argv[2]);
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const shots = [];
async function phone() {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  return { ctx, page };
}
async function shot(page, name) {
  await page.waitForTimeout(900); // let images, fonts and toasts settle
  await page.screenshot({ path: `${OUT}/${name}.png` });
  shots.push(name);
  console.log('saved', name);
}
const btn = (page, name) => page.getByRole('button', { name, exact: true }).first();
async function devSignIn(page, label) {
  await page.goto(BASE);
  await btn(page, label).click();
  await page.getByText('Alumni feed').first().waitFor({ timeout: 30000 });
}
async function go(page, path, text) {
  await page.goto(BASE + path);
  if (text) await page.getByText(text).first().waitFor({ timeout: 30000 });
}

// STUD-1: login screen and role homes.
{
  const { ctx, page } = await phone();
  await page.goto(BASE);
  await page.getByText('Sign in with Microsoft').first().waitFor({ timeout: 60000 });
  await shot(page, 'STUD-1-login');
  await ctx.close();
}

// Student: feed, CV, lost & found, report, counselling.
{
  const { ctx, page } = await phone();
  await devSignIn(page, 'Student');
  await page.getByText('Junior Flutter').first().waitFor();
  await shot(page, 'STUD-1-student-home');
  await page.mouse.move(180, 500);
  await page.mouse.wheel(0, 380);
  await shot(page, 'STUD-3-feed');

  await go(page, '/cv', 'sections complete');
  await shot(page, 'STUD-5-cv-home');
  await go(page, '/cv/edit', 'Full name');
  await shot(page, 'STUD-5-cv-form');
  await go(page, '/cv/edit?section=education', 'Institution');
  await shot(page, 'STUD-5-cv-form-education');
  await go(page, '/cv/preview', 'Ayesha Khan');
  await shot(page, 'STUD-6-cv-preview');

  await go(page, '/items', 'Black Casio');
  await shot(page, 'STUD-7-lost-and-found-list');
  await page.mouse.move(180, 500);
  await page.mouse.wheel(0, 420);
  await shot(page, 'STUD-7-i-found-this');
  // v1.0 has no separate item screen: the card is the item detail. Capture it on its own.
  const box = await page.getByText('Black Casio').first().evaluate((el) => {
    let n = el;
    while (n && !(parseFloat(getComputedStyle(n).borderTopLeftRadius) >= 12 && n.getBoundingClientRect().width > 300)) n = n.parentElement;
    const r = (n ?? el).getBoundingClientRect();
    return { x: r.x - 8, y: r.y - 8, width: r.width + 16, height: r.height + 16 };
  });
  await page.screenshot({ path: `${OUT}/STUD-7-item-detail.png`, clip: box });
  shots.push('STUD-7-item-detail');
  await go(page, '/items/new', 'Description');
  await page.getByRole('radio', { name: 'I found something' }).click();
  await page.getByLabel('Description', { exact: true }).fill('Black leather wallet with a UCP student card inside.');
  await page.getByLabel('Location', { exact: true }).fill('Parking area B');
  await shot(page, 'STUD-7-report-item-form');

  await go(page, `/report/${ids.usman}?name=${encodeURIComponent('Usman Tariq')}`, 'Reason');
  await page.getByRole('radio', { name: 'Fake referral or offer' }).click().catch(() => {});
  await page.getByLabel('Details', { exact: true }).fill('Asked for a fee before sharing the referral.');
  await shot(page, 'STUD-8-report-user');

  await go(page, '/counselling', 'Open slots');
  await page.getByText('Dr. Sara Ahmed').first().waitFor();
  await shot(page, 'STUD-10-open-slots');
  await page.getByRole('radio', { name: /My requests/ }).click();
  await page.getByText('Approved').first().waitFor();
  await shot(page, 'STUD-10-my-requests');
  await ctx.close();
}

// Faculty: home, slots, add slot, requests.
{
  const { ctx, page } = await phone();
  await devSignIn(page, 'Faculty');
  await shot(page, 'STUD-1-faculty-home');
  await go(page, '/counselling', 'My slots');
  await shot(page, 'STUD-9-faculty-slots');
  await go(page, '/slots/new', 'Start time');
  for (const group of ['Date', 'Start time', 'Length']) {
    await page.getByRole('radiogroup', { name: group }).getByRole('radio').filter({ hasNot: page.locator('[aria-disabled="true"]') }).nth(1).click();
  }
  await shot(page, 'STUD-9-faculty-add-slot');
  await go(page, '/counselling', 'My slots');
  await page.getByRole('radio', { name: /^Requests/ }).click();
  await page.getByText('Approve').first().waitFor();
  await shot(page, 'STUD-10-faculty-requests');
  await ctx.close();
}

// Student 2 (Bilal): his lost calculator got an "I found this" response.
{
  const { ctx, page } = await phone();
  await devSignIn(page, 'Student 2');
  await go(page, '/items', 'Black Casio');
  await page.getByText(/found it/).first().waitFor({ timeout: 30000 });
  await page.mouse.move(180, 500);
  await page.mouse.wheel(0, 420);
  await shot(page, 'STUD-7-reporter-sees-response');
  await go(page, '/item-responses', 'people responded');
  await shot(page, 'STUD-7-item-responses');
  await ctx.close();
}

// Admin: escalated reports.
{
  const { ctx, page } = await phone();
  await devSignIn(page, 'Admin');
  await go(page, '/moderation', 'Hina Raza');
  await shot(page, 'STUD-8-admin-reports');
  await ctx.close();
}

// Alumnus: sign in and create a post.
{
  const { ctx, page } = await phone();
  await go(page, '/alumni-sign-in', 'Password');
  await page.getByLabel('Email', { exact: true }).fill('alumnus.demo@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Alumni2024');
  await btn(page, 'Sign in').click();
  await page.getByText('Alumni feed').first().waitFor({ timeout: 30000 });
  await page.getByText('interested').first().waitFor({ timeout: 30000 });
  await page.mouse.move(180, 500);
  await page.mouse.wheel(0, 380);
  await shot(page, 'STUD-4-alumnus-feed-interest');
  await go(page, '/interests', 'want your help');
  await shot(page, 'STUD-4-interested-students');
  await go(page, '/posts/new', 'Details');
  await page.getByRole('radio', { name: 'Referral' }).click();
  await page.getByLabel('Title', { exact: true }).fill('Backend intern referral at 10Pearls');
  await page.getByLabel('Details', { exact: true }).fill('10Pearls Lahore is taking two backend interns (Node.js). Share your CV here and I will refer strong profiles.');
  await shot(page, 'STUD-4-create-post');
  await ctx.close();
}

// STUD-2: alumni registration, OTP (read from the dev console log), set password.
{
  const { ctx, page } = await phone();
  let otp = null;
  page.on('console', (m) => {
    const hit = m.text().match(/OTP for .*?(\d{6})/);
    if (hit) otp = hit[1];
  });
  await go(page, '/alumni-register', 'Roll number');
  await page.getByLabel('Full name', { exact: true }).fill('Fatima Noor');
  await page.getByLabel('Roll number', { exact: true }).fill('L1F18BSCS0099');
  await page.getByLabel('Personal email', { exact: true }).fill('fatima.noor@example.com');
  await shot(page, 'STUD-2-alumni-registration');
  await btn(page, 'Send code').click();
  await page.getByLabel('Verification code', { exact: true }).waitFor({ timeout: 30000 });
  for (let i = 0; i < 50 && !otp; i++) await page.waitForTimeout(200);
  if (!otp) throw new Error('OTP not found in console');
  await page.getByLabel('Verification code', { exact: true }).fill(otp);
  await shot(page, 'STUD-2-otp');
  await btn(page, 'Verify').click();
  await page.getByLabel('Confirm password', { exact: true }).waitFor({ timeout: 30000 });
  await page.getByLabel('Password', { exact: true }).fill('Fatima2024');
  await page.getByLabel('Confirm password', { exact: true }).fill('Fatima2024');
  await shot(page, 'STUD-2-set-password');
  await ctx.close();
}

await browser.close();
console.log(`done: ${shots.length} screenshots`);
