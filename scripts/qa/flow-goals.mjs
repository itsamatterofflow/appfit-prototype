// Click-through check for Goals: seeded cards, new goal with suggestion, edit, delete, focus.
// Usage: node scripts/qa/flow-goals.mjs <baseUrl> <outDir>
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
const shot = (n) => page.screenshot({ path: path.join(out, n), fullPage: true });

await page.goto(base + '/sign-in');
await page.evaluate(async () => {
  localStorage.setItem('appfit:demo-panel', 'false');
  await window.__appfit.seed('oneYear');
});
await page.goto(base + '/goals');
await page.getByRole('heading', { name: 'This Quarter’s Goals' }).waitFor({ timeout: 8000 });
await page.getByRole('heading', { name: 'New Installs' }).waitFor();
await page.waitForTimeout(900);
await shot('goals.png');
step('seeded goals render');

await page.getByRole('button', { name: 'New Goal' }).click();
await page.getByRole('button', { name: 'Create Goal' }).click();
await page.getByText('Choose the metric this goal tracks.').waitFor();
await page.getByLabel('Metric', { exact: true }).selectOption('new-trials');
await page.getByRole('button', { name: /^Use / }).click();
await shot('goal-sheet.png');
await page.getByRole('button', { name: 'Create Goal' }).click();
await page.getByText('Goal set for New Trials.').waitFor({ timeout: 6000 });
await page.getByRole('heading', { name: 'New Trials' }).waitFor();
step('new goal: validation, suggested target, created');

await page.getByRole('button', { name: 'Edit New Trials goal' }).click();
await page.getByText('Monthly', { exact: true }).click();
await page.getByRole('button', { name: 'Save Changes' }).click();
await page.getByText('Goal saved.').waitFor({ timeout: 6000 });
await page
  .getByText(/per month/)
  .first()
  .waitFor();
step('goal edited to monthly');

await page.getByRole('button', { name: 'Edit New Trials goal' }).click();
await page.getByRole('button', { name: 'Delete Goal' }).click();
await page
  .getByRole('dialog', { name: /Delete the New Trials goal/ })
  .getByRole('button', { name: 'Delete Goal' })
  .click();
await page.getByText('Goal deleted.').waitFor({ timeout: 6000 });
step('goal deleted');

await page.getByRole('button', { name: 'Change' }).click();
await page.getByText('Optimizing revenue', { exact: true }).click();
await page.getByRole('button', { name: 'Save Focus' }).click();
await page.getByText('Team focus set to optimizing revenue.').waitFor({ timeout: 6000 });
step('focus changed');

await page.evaluate(async () => {
  await window.__appfit.seed('oneDay');
});
await page.goto(base + '/goals');
await page.getByText('No goals yet').waitFor({ timeout: 8000 });
step('empty state');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
