// Click-through check: onboarding questions → connect a source → metrics; 404 pages.
// Usage: node scripts/qa/flow-onboarding.mjs <baseUrl> <outDir>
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
  await window.__appfit.seed('firstTime');
});
await page.goto(base + '/');
await page.waitForURL('**/onboarding', { timeout: 8000 });
await page.getByRole('heading', { name: 'Tell Us About Your Product' }).waitFor();
step('first-time user lands on onboarding');
await page.getByRole('button', { name: 'Continue' }).click();
await page.getByText('Enter your company’s name.').waitFor();
await page.getByText('Choose at least one platform.').waitFor();
step('onboarding validation');
await page.getByLabel('Company Name').fill('Tally Labs');
await page.getByText('Seed', { exact: true }).click();
await page.getByText('Finance', { exact: true }).click();
await page.getByText('iOS', { exact: true }).click();
await page.getByText('Android', { exact: true }).click();
await page.getByText('Acquire more users').click();
await page.getByText('Installs', { exact: true }).click();
await shot('onboarding.png');
await page.getByRole('button', { name: 'Continue' }).click();
await page
  .getByRole('heading', { name: 'How Would You Like to Connect Your Data?' })
  .waitFor({ timeout: 8000 });
step('onboarding saved → connect source');
await page.getByRole('button', { name: 'Connect Amplitude Data' }).click();
await page.getByRole('button', { name: 'Next' }).click();
await page.getByText('Amplitude Data connected.').waitFor({ timeout: 8000 });
await shot('connect.png');
await page.getByRole('button', { name: 'Go to My Metrics' }).click();
await page.waitForURL('**/metrics');
await page.getByRole('heading', { name: 'Metrics', level: 1 }).waitFor({ timeout: 8000 });
step('source connected → metrics');

await page.goto(base + '/summary');
await page.getByText('Acquiring new users', { exact: true }).waitFor({ timeout: 8000 });
step('focus answer shows on Summary');

await page.goto(base + '/does-not-exist');
await page.getByRole('heading', { name: 'Page not found' }).waitFor({ timeout: 8000 });
await shot('404.png');
await page.goto(base + '/metrics/nope');
await page.getByRole('heading', { name: 'Metric not found' }).waitFor({ timeout: 8000 });
await page.getByRole('link', { name: 'Go to Metrics' }).click();
await page.waitForURL('**/metrics');
step('404 standalone and in-shell');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
