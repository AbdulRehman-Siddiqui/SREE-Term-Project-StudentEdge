// Produces the CV PDF with the same pure functions the app uses (buildCv + renderCvHtml),
// printed by Chromium, plus a PNG of its first page. The web app hands this HTML to the
// browser print dialog, which a script cannot drive.
import { chromium } from 'playwright';
import { renderCvHtml } from '../../src/features/cv/html';
import { buildCv } from '../../src/features/cv/template';

const answers = JSON.parse(process.argv[2]);
const outDir = process.argv[3];
const base = process.argv[4] || 'STUD-6-exported';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.setContent(renderCvHtml(buildCv(answers)), { waitUntil: 'load' });
  await page.pdf({ path: `${outDir}/${base}-cv.pdf`, format: 'A4', printBackground: true });
  await page.emulateMedia({ media: 'print' });
  await page.screenshot({ path: `${outDir}/${base}-pdf.png` });
  await browser.close();
})();
