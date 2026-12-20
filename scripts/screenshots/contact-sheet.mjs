// Combines every docs/screenshots/STUD-*.png into one labelled overview image, all-screens.png.
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const dir = 'docs/screenshots';
const order = ['STUD-1', 'STUD-2', 'STUD-3', 'STUD-4', 'STUD-9', 'STUD-5', 'STUD-6', 'STUD-7', 'STUD-8', 'STUD-10'];
const files = readdirSync(dir)
  .filter((f) => /^STUD-.*\.png$/.test(f) && f !== 'STUD-7-item-detail.png')
  .sort((a, b) => order.indexOf(a.match(/^STUD-\d+/)[0]) - order.indexOf(b.match(/^STUD-\d+/)[0]) || a.localeCompare(b));
const tiles = files
  .map((f) => `<figure><img src="data:image/png;base64,${readFileSync(`${dir}/${f}`).toString('base64')}"><figcaption>${f.replace('.png', '')}</figcaption></figure>`)
  .join('');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } });
await page.setContent(`<body style="margin:0;padding:32px;background:#EEEAF5;font-family:Segoe UI,Arial;width:1736px">
  <h1 style="margin:0 0 4px;font-size:34px;color:#17121F">Student-Edge v1.0 · all screens</h1>
  <p style="margin:0 0 24px;color:#71717A;font-size:16px">Expo web build, 360×800 phone viewport, Firebase emulators with demo data</p>
  <style>main{display:grid;grid-template-columns:repeat(6,1fr);gap:20px}figure{margin:0}img{width:100%;border-radius:18px;box-shadow:0 6px 18px rgba(23,18,31,.12)}
  figcaption{margin-top:8px;font-size:13px;color:#43207A;font-weight:600;text-align:center}</style><main>${tiles}</main></body>`, { waitUntil: 'load' });
await page.screenshot({ path: `${dir}/all-screens.png`, fullPage: true });
await browser.close();
console.log(`all-screens.png: ${files.length} screens`);
