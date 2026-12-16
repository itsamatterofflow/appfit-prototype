// Click-through check: connect/disconnect a source, project name, reminders, invite/remove, profile.
// Usage: node scripts/qa/flow-settings.mjs <baseUrl> <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base = 'http://localhost:5173', out = '.qa'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const step = (s) => console.log('✓', s);
const shot = (n) => page.screenshot({ path: path.join(out, n) });

await page.goto(base + '/sign-in');
await page.evaluate(async () => {
  localStorage.setItem('appfit:demo-panel', 'false');
  await window.__appfit.seed('oneDay');
});

await page.goto(base + '/connectors');
await page.getByRole('button', { name: /Segment/ }).click();
await page.getByRole('heading', { name: 'Segment Destination' }).waitFor();
await page.getByRole('button', { name: 'Copy API Key' }).click();
await page.getByText('API key copied.').waitFor();
await shot('connector-sheet.png');
await page.getByRole('button', { name: 'Next' }).click();
await page.getByText('Segment connected.').waitFor({ timeout: 6000 });
await page.getByText(/Connected just now · Syncs every hour/).waitFor();
step('Segment connected from the sheet');
await page.getByRole('button', { name: 'Disconnect Segment' }).click();
await page
  .getByRole('dialog', { name: 'Disconnect Segment?' })
  .getByRole('button', { name: 'Disconnect' })
  .click();
await page.getByText('Segment disconnected.').waitFor({ timeout: 6000 });
step('Segment disconnected after confirm');

await page.goto(base + '/settings');
const name = page.getByLabel('Project Name');
await name.fill('Tally Growth');
await name.blur();
await page.getByText('Project name saved.').waitFor({ timeout: 6000 });
await page.getByRole('switch', { name: 'Email' }).click();
await page.getByText('Email reminders turned off.').waitFor({ timeout: 6000 });
await shot('settings.png');
step('project name and reminder saved');

await page.goto(base + '/settings/team');
await page.getByRole('button', { name: 'Invite' }).click();
await page.getByRole('button', { name: 'Send Invite' }).click();
await page.getByText('Enter their first name.').waitFor();
await page.getByLabel('First Name').fill('Dana');
await page.getByLabel('Last Name').fill('Lee');
await page.getByLabel('Work Email').fill('dana@tallyapp.com');
await page.getByLabel('Position').selectOption('Marketing');
await page.getByRole('button', { name: 'Send Invite' }).click();
await page.getByText('Invite sent to dana@tallyapp.com.').waitFor({ timeout: 6000 });
await page.getByRole('heading', { name: 'Invites Sent' }).waitFor();
await shot('team.png');
step('invite validated and sent');
await page.getByRole('button', { name: 'Cancel invite for Dana Lee' }).click();
await page.getByRole('button', { name: 'Cancel Invite', exact: true }).click();
await page.getByText('Invite for Dana canceled.').waitFor({ timeout: 6000 });
step('invite canceled');

await page.goto(base + '/settings/profile');
await page.getByLabel('First Name').fill('Matthew');
await page.getByRole('button', { name: 'Save Profile' }).click();
await page.getByText('Profile saved.').waitFor({ timeout: 6000 });
await page.getByRole('button', { name: 'Change Password' }).click();
await page.getByText('Enter your password.').first().waitFor();
await shot('profile.png');
step('profile saved; password form validates');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
