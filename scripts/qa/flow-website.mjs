// Website check: every website page renders at each size, its interactive parts work,
// links lead into the app, signed-in people get "Open AppFit", and axe finds no WCAG A/AA issues in either theme.
// Usage: node scripts/qa/flow-website.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
import { SITE_PATHS } from '../../src/screens/website/sitePaths.js';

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
const expect = (ok, message) => {
  if (!ok) throw new Error(message);
};

async function newContext(theme, width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  context.setDefaultTimeout(8000);
  context.on('weberror', (e) => errors.push(e.error().message));
  context.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return context;
}

async function phone(page) {
  await page.goto(base + '/integrations');
  await page.getByRole('button', { name: /Slack/ }).click();
  await page.waitForTimeout(300);
  const top = await page
    .getByRole('heading', { name: 'Slack Alerts' })
    .evaluate((el) => el.getBoundingClientRect().top);
  expect(top > 0 && top < 844, 'picked tool is off screen on a phone');
  step('phone: picking a tool shows its setup steps');
}

/** Each check opens its page from the front page's nav, then uses the interactive parts. */
const PAGE_CHECKS = [
  async ({ page, button, open }) => {
    await open('Features', '/features');
    await button('Next week').click();
    await page.getByText('Dec 8 to Dec 14').first().waitFor();
    expect(await button('Next week').isDisabled(), 'can step past the last week');
    await button('Summary').click();
    await page.getByText('2 releases, 1 experiment').waitFor();
    await button('Alerts').click();
    await page.getByRole('switch', { name: 'Churn spike alert' }).click();
    await page.getByText('4 of 4 alerts on.').waitFor();
    await button('Team').click();
    await page.getByText('Dana Cole').waitFor();
    await button('12 months').click();
    await page.getByText('Last 12 months').waitFor();
    step('Features: weeks, app screens, alerts, phone ranges');
  },
  async ({ page, button, open }) => {
    await open('Solutions', '/solutions/product-managers');
    await page.getByRole('button', { name: /^Wed/ }).click();
    await page.getByText('An alert catches a bad release').waitFor();
    await page.getByRole('link', { name: 'Growth teams' }).first().click();
    await button('Annual plan banner 9 days · Revenue').click();
    await page.getByText('B is losing').waitFor();
    await page.getByRole('link', { name: 'Executives' }).first().click();
    await button('Headlines').click();
    await page.getByText('About 20 seconds to read').waitFor();
    await page.getByText('“Can the board see this?”').click();
    await page.getByText('Add board members as Viewers.').waitFor();
    step('Solutions: days, tests, detail level, questions');
  },
  async ({ page, button, open }) => {
    await open('Integrations', '/integrations');
    await page.getByLabel('Search integrations').fill('warehouse');
    await page.getByText('2 integrations').waitFor();
    await page.getByRole('button', { name: /Snowflake/ }).click();
    await button('I want this').click();
    await page.getByText('213').waitFor();
    await page.getByLabel('Search integrations').fill('zzz');
    await page.getByText('No match for “zzz” yet.').waitFor();
    await button('Request it').click();
    await page.getByText('Type the name of a tool first.').waitFor();
    await page.getByLabel('Tool name').fill('PostHog');
    await button('Request it').click();
    await page.getByText('We added a vote for PostHog.').waitFor();
    step('Integrations: search, vote, no match, request');
  },
  async ({ page, button, open }) => {
    await open('Pricing', '/pricing');
    const suggested = page.locator('.site-finder__plan');
    const suggests = async (text) =>
      expect((await suggested.textContent()) === text, `plan finder does not suggest ${text}`);
    await suggests('Growth $79 a month');
    await page.getByRole('slider').fill('3');
    await suggests('Starter $29 a month');
    await button('Annual · save 20%').click();
    await suggests('Starter $23 a month');
    await page.getByRole('checkbox').check();
    await suggests('Business custom price');
    step('Pricing: billing, plan finder');
  },
  async ({ page, button, open }) => {
    await open('Changelog', '/changelog');
    await button('Show older updates').click();
    await page.getByText('Anomaly alerts').waitFor();
    await page.getByRole('button', { name: /^Fixed/ }).click();
    expect((await page.locator('article').count()) === 2, 'Fixed filter should show 2 updates');
    await page.getByRole('button', { name: /^All/ }).click();
    await page.getByRole('link', { name: 'Set up Segment' }).click();
    await page.getByRole('heading', { name: 'Segment Data Destination' }).waitFor();
    step('Changelog: filter, older updates, link to Segment setup');
  },
  async ({ page, button, open }) => {
    await open('Contact', '/contact');
    await button('Send to sales').click();
    await page.getByText('Add your name so Ana knows who to ask for.').waitFor();
    await page.getByLabel('Your name').fill('Test Person');
    await page.getByLabel('Work email').fill('test@example.com');
    await button('Send to sales').click();
    await page.getByRole('heading', { name: 'Thanks, Test. Your message is in.' }).waitFor();
    await page.getByRole('button', { name: /^Get support/ }).click();
    await button('Send to support').waitFor();
    step('Contact: errors, sent, switching topic');
  },
];

async function checkPage(run) {
  const context = await newContext('light', 1440, 900);
  const page = await context.newPage();
  const button = (name) => page.getByRole('button', { name, exact: true });
  const nav = page.getByRole('navigation', { name: 'Main' });
  const open = async (label, url) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await nav.getByRole('link', { name: label }).evaluate((el) => el.click());
    await page.waitForURL('**' + url);
    await page.waitForTimeout(300);
    expect(!(await page.evaluate(() => window.scrollY)), `${url} opened scrolled down`);
    const current = await nav.locator('[aria-current=page]').textContent();
    expect(current === label, `${url} marks "${current}" in the nav`);
  };
  await page.goto(base + '/');
  await run({ page, button, open });
  await context.close();
}

async function check([theme, width, height]) {
  const context = await newContext(theme, width, height);
  const page = await context.newPage();
  for (const url of SITE_PATHS) {
    const name = url.slice(1).replace('/', '-') || 'home';
    await page.goto(base + url);
    await page.locator('.site h1').waitFor(); // not the app's "not found" page
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(out, `website-${name}-${theme}-${width}.png`),
      fullPage: true,
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (overflow > 0) errors.push(`${url} ${width}px: page scrolls sideways by ${overflow}px`);
    // The site clips sideways overflow, so also look for content past the right edge.
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll('.site main *')]
        .filter((el) => !el.closest('.site-table-scroll, .visually-hidden'))
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
        .map((el) => el.className || el.tagName),
    );
    if (cut.length) errors.push(`${url} ${width}px: cut off on the right: ${cut.slice(0, 5)}`);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    for (const v of violations)
      errors.push(
        `axe ${url} ${theme} ${width}: ${v.id} ${v.nodes.map((n) => n.target).join(' | ')}`,
      );
  }
  step(`${theme} ${width}px: all pages render`);

  if (theme === 'light' && width === 390) await phone(page);
  if (theme === 'light' && width === 1440) {
    await page.goto(base + '/');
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

    await page.getByRole('link', { name: 'Careers' }).click();
    await page.getByText('That page isn’t part of this prototype yet.').waitFor();
    if (page.url() !== base + '/') throw new Error('missing page left the website');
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
await Promise.all(PAGE_CHECKS.map(checkPage));
console.log(errors.length ? `problems:\n  ${errors.join('\n  ')}` : 'no console or axe errors');
await browser.close();
process.exitCode = errors.length ? 1 : 0;
