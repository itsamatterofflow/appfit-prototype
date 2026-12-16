// Click-through check for Summary: 1D/1W toggle, add recommended metric, start-state event form.
// Usage: node scripts/qa/flow-summary.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);

async function seed(timeline) {
  await page.goto(base + '/sign-in');
  await page.evaluate(async (t) => {
    localStorage.setItem('appfit:demo-panel', 'false');
    await window.__appfit.seed(t);
  }, timeline);
  await page.goto(base + '/summary');
  await page.getByRole('heading', { name: 'Focused Metrics' }).waitFor({ timeout: 8000 });
}

await seed('oneYear');
await page.getByRole('button', { name: 'One day' }).click();
await page.getByRole('button', { name: 'Previous day' }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(out, 'summary-1d.png') });
step('1D view and previous day');

await page.getByRole('button', { name: 'Add Activation Rate' }).click();
await page.getByText('Activation Rate added.').waitFor({ timeout: 5000 });
await page.getByRole('button', { name: 'Add Activation Rate' }).waitFor({ state: 'detached' });
step('recommended metric added and removed from the list');

await seed('firstTime');
await page.getByRole('button', { name: 'Answer' }).click();
await page.getByText('Data → Events').waitFor();
step('help tip expands');
await page.getByRole('button', { name: 'Save' }).click();
await page.getByText('Enter the event name exactly').waitFor();
await page.getByLabel(/Event name for/).fill('app_installed');
await page.getByRole('button', { name: 'Save' }).click();
await page
  .getByText('New Installs will fill in once app_installed fires.')
  .waitFor({ timeout: 5000 });
await page.getByText('Why don’t I see any data?').waitFor();
step('event saved; card moves to the collecting state');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
