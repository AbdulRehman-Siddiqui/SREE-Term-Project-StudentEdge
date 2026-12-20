// Renders simple placeholder "photos" for seeded lost & found items (no real photos available).
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const out = new URL('./photos/', import.meta.url);
mkdirSync(out, { recursive: true });
const photos = [
  ['calculator.png', '🧮', '#E2ECFB', '#2563EB'],
  ['bottle.png', '🧴', '#DDF5EA', '#0F8A5F'],
  ['hoodie.png', '🧥', '#EFE8FA', '#5B2C9F'],
  ['keys.png', '🔑', '#FFF1D9', '#B45309'],
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
for (const [file, emoji, bg, fg] of photos) {
  await page.setContent(`<body style="margin:0;width:800px;height:600px;display:flex;align-items:center;justify-content:center;
    background:radial-gradient(circle at 30% 30%, #fff 0%, ${bg} 60%, ${fg}33 100%)">
    <div style="font-size:260px;filter:drop-shadow(0 20px 30px ${fg}55)">${emoji}</div></body>`);
  await page.screenshot({ path: fileURLToPath(new URL(file, out)) });
}
await browser.close();
console.log('photos ready');
