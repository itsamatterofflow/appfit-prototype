// Screenshot routes for visual QA against Figma.
// Usage: node scripts/qa/shoot.mjs <baseUrl> <outDir> <timeline|none> <theme> <route>@<w>x<h> ...
// e.g.   node scripts/qa/shoot.mjs http://localhost:5173 .qa oneWeek light /metrics@1512x982 /metrics@390x844
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base, out, timeline, theme, ...shots] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

for (const shot of shots) {
  const [route, size] = shot.split('@');
  const [width, height] = size.split('x').map(Number);
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on(
    'console',
    (m) => ['error', 'warning'].includes(m.type()) && errors.push(`${m.type()}: ${m.text()}`),
  );
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  // Seed storage via the app's own seed builder (exposed in dev as window.__appfit).
  await page.goto(base + '/sign-in');
  await page.evaluate(
    async ({ timeline, theme }) => {
      localStorage.setItem('appfit:theme', theme);
      localStorage.setItem('appfit:demo-panel', 'false');
      if (timeline !== 'none') await window.__appfit.seed(timeline);
    },
    { timeline, theme },
  );
  await page.goto(base + route);
  await page.waitForTimeout(2600); // splash (1s) + fake delays
  const name = `${route.replace(/\//g, '_') || 'root'}_${timeline}_${theme}_${width}x${height}.png`;
  await page.screenshot({ path: path.join(out, name), fullPage: true });
  console.log(name, errors.length ? `\n  ${errors.join('\n  ')}` : '');
  await context.close();
}
await browser.close();
