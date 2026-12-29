// Website check: "/" shows the website, its calculator, pricing toggle and newsletter work,
// links lead into the app, signed-in people get "Open AppFit", and axe finds no WCAG A/AA issues in either theme.
// Usage: node scripts/qa/flow-website.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const step = (s) => console.log('✓', s);

// The sizes don't depend on each other, so they run at the same time.
const views = [
  ['light', 1440, 900],
  ['dark', 1440, 900],
  ['light', 768, 1024],
  ['light', 390, 844],
];
async function check([theme, width, height]) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base + '/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, `website-${theme}-${width}-fold.png`) });
  await page.screenshot({
    path: path.join(out, `website-${theme}-${width}.png`),
    fullPage: true,
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 0) throw new Error(`${width}px: page scrolls sideways by ${overflow}px`);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  for (const v of violations)
    errors.push(`axe ${theme} ${width}: ${v.id} ${v.nodes.map((n) => n.target).join(' | ')}`);
  step(`${theme} ${width}px renders`);

  if (theme === 'light' && width === 1440) {
    const total = page.locator('.site-calc__total');
    if ((await total.textContent()) !== '432 hours') throw new Error('calculator default is off');
    await page.getByRole('slider', { name: /People/ }).fill('10');
    if ((await total.textContent()) !== '720 hours') throw new Error('calculator did not update');
    step('reporting calculator');

    await page.getByRole('button', { name: /Annual/ }).click();
    await page.getByText('Billed $276 a year').waitFor();
    await page.getByText('Billed $756 a year').waitFor();
    step('annual pricing');

    await page.getByRole('button', { name: 'Subscribe' }).click();
    await page.getByText('Enter your email address.').waitFor();
    await page.getByLabel(/tips every month/).fill('test@example.com');
    await page.getByRole('button', { name: 'Subscribe' }).click();
    await page.getByRole('button', { name: 'Subscribed' }).waitFor();
    step('newsletter: error, then subscribed');

    await page.getByRole('link', { name: 'Resources' }).click();
    await page.getByText('That page isn’t part of this prototype yet.').waitFor();
    if (new URL(page.url()).pathname !== '/') throw new Error('missing page left the website');
    step('pages that do not exist show a message');

    await page.getByRole('link', { name: 'Start free trial' }).last().click();
    await page.waitForURL('**/sign-up');
    await page.getByRole('heading', { name: 'Create Your Account' }).waitFor();
    if (await page.evaluate(() => window.scrollY)) throw new Error('sign-up opened scrolled down');
    await page.goBack();
    await page.getByRole('link', { name: 'Log in' }).click();
    await page.waitForURL('**/sign-in');
    await page.goBack();
    step('links lead to sign up and sign in');

    await page.getByRole('button', { name: 'Or try the live demo first' }).click();
    await page.waitForURL('**/metrics');
    await page.goto(base + '/');
    await page.getByRole('link', { name: 'Open AppFit' }).first().click();
    await page.waitForURL('**/metrics');
    step('live demo opens Metrics; signed in, the website shows Open AppFit');
  }
  await context.close();
}
await Promise.all(views.map(check));
console.log(errors.length ? `problems:\n  ${errors.join('\n  ')}` : 'no console or axe errors');
await browser.close();
process.exitCode = errors.length ? 1 : 0;
