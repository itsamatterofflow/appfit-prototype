// Click-through check for the metric editor: validation, computed metric create, edit, delete.
// Usage: node scripts/qa/flow-metric-editor.mjs <baseUrl> <outDir>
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

await page.goto(base + '/sign-in');
await page.evaluate(async () => {
  localStorage.setItem('appfit:demo-panel', 'false');
  await window.__appfit.seed('oneYear');
});
await page.goto(base + '/metrics/new');
await page.getByRole('heading', { name: "Growth's New Metric" }).waitFor({ timeout: 8000 });
step('sheet opens with default title');

await page.getByRole('button', { name: 'Create Metric' }).click();
await page.getByText('Give this metric a name').waitFor();
await page.getByText('Choose the event that tracks this metric.').waitFor();
const focused = await page.evaluate(() => document.activeElement?.name);
if (focused !== 'name') throw new Error(`expected focus on name, got ${focused}`);
step('validation errors shown, focus moved to first invalid field');

await page.getByLabel('Display Name').fill('Scan → subscription rate');
await page.getByText('Computed', { exact: true }).click();
await page.getByLabel('Metric 1').selectOption('new-subscribers');
await page.getByLabel('Metric 2').selectOption('active-users');
await page.getByText('Percentage', { exact: true }).click();
await page.screenshot({ path: path.join(out, 'editor-computed.png') });
await page.getByRole('button', { name: 'Create Metric' }).click();
await page.waitForURL('**/metrics', { timeout: 8000 });
await page.getByText('Scan → subscription rate was created.').waitFor();
await page.getByRole('link', { name: /Scan → subscription rate/ }).waitFor();
step('computed metric created, toast shown, card in list');
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, 'editor-created.png'), fullPage: true });

await page.getByRole('link', { name: /Scan → subscription rate/ }).click();
await page.getByRole('link', { name: 'Edit' }).click();
await page.getByRole('button', { name: 'Delete Metric' }).click();
await page.getByRole('heading', { name: 'Delete Scan → subscription rate?' }).waitFor();
await page
  .getByRole('dialog', { name: /Delete/ })
  .getByRole('button', { name: 'Delete Metric' })
  .click();
await page.waitForURL('**/metrics', { timeout: 8000 });
await page.getByText('Scan → subscription rate was deleted.').waitFor();
step('team metric deleted after confirm');

await page.goto(base + '/metrics/new');
await page.getByRole('heading', { name: "Growth's New Metric" }).waitFor({ timeout: 8000 });
await page.keyboard.press('Escape');
await page.waitForURL('**/metrics');
step('Escape closes the sheet');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
