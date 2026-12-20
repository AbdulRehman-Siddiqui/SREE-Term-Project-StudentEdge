// Phase 2 screenshots of the AI CV flow. Needs the app on :8081, emulators with Auth emulated,
// the AI service on :8000, and scripts/screenshots/seed-phase2-cv.mjs run first.
// Usage: node scripts/screenshots/capture-phase2-ai.mjs [appUrl] [--fallback-only | --suggestions-only]
import { chromium } from "playwright";
const APP =
  process.argv.slice(2).find((a) => a.startsWith("http")) ||
  "http://localhost:8081";
const ONLY = process.argv.includes("--fallback-only")
  ? "fallback"
  : process.argv.includes("--suggestions-only")
    ? "suggestions"
    : "all";
const OUT = "docs/screenshots/phase2";
const b = await chromium.launch();
const ctx = await b.newContext({
  viewport: { width: 360, height: 800 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});

async function signedInPage({ blockAi = false } = {}) {
  const p = await ctx.newPage();
  if (blockAi) await p.route(/:8000\//, (r) => r.abort("connectionrefused")); // AI service unreachable, this page only
  await p.goto(APP);
  const student = p
    .getByRole("button", { name: "Student", exact: true })
    .first();
  const feed = p.getByText("Alumni feed").first();
  await Promise.race([
    student.waitFor({ timeout: 120000 }),
    feed.waitFor({ timeout: 120000 }),
  ]);
  if (await student.isVisible()) await student.click();
  await feed.waitFor({ timeout: 60000 });
  return p;
}
const shot = async (p, name) => {
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${name}.png` });
  console.log("saved", name);
};

// 1. Suggestions from real Gemini.
let p;
if (ONLY !== "fallback") {
  p = await signedInPage();
  await p.goto(`${APP}/cv/ai`);
  await p
    .getByText(/suggested rewrite/)
    .first()
    .waitFor({ timeout: 180000 });
  await shot(p, "10-ai-suggestions");
  await p.getByText("Ask again").last().scrollIntoViewIfNeeded();
  await shot(p, "11-ai-suggestions-tips");
  await p.close();
}

// 2. AI service unreachable, then Continue with my CV.
if (ONLY !== "suggestions") {
  p = await signedInPage({ blockAi: true });
  await p.goto(`${APP}/cv/ai`);
  await p
    .getByText(
      "AI suggestions are unavailable right now. Your CV is unchanged.",
    )
    .waitFor({ timeout: 90000 });
  await shot(p, "12-ai-unavailable-error");
  await p.getByRole("button", { name: "Continue with my CV" }).click();
  await p.waitForURL(/cv\/preview/);
  await p.getByText("Campus Bus Tracker").last().waitFor({ timeout: 30000 });
  await shot(p, "13-preview-after-continue");
  await p.getByText("Save as PDF").last().scrollIntoViewIfNeeded();
  await shot(p, "14-preview-after-continue-bottom");
}
await b.close();
