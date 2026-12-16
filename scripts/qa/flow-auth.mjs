// Click-through check: sign up → verify (error + success) → onboarding; forgot password (all steps).
// Usage: node scripts/qa/flow-auth.mjs <baseUrl> <outDir>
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
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem('appfit:demo-panel', 'false');
});
await page.goto(base + '/sign-up');
await page.getByRole('heading', { name: 'Create Your Account' }).waitFor({ timeout: 8000 });
if (!(await page.getByRole('button', { name: 'Sign Up' }).isDisabled()))
  throw new Error('Sign Up should be disabled until terms are accepted');
await page.waitForTimeout(500);
await shot('signup.png');
await page.getByLabel('First Name').fill('Alex');
await page.getByLabel('Last Name').fill('Kim');
await page.getByLabel('Email Address').fill('alex@tallyapp');
await page.getByLabel('Password', { exact: true }).fill('short');
await page.getByLabel(/I agree to the/).check();
await page.getByRole('button', { name: 'Sign Up' }).click();
await page.getByText('Enter an email like name@company.com.').waitFor();
await page.getByText('Use at least 8 characters.').waitFor();
step('sign-up validation');
await page.getByLabel('Email Address').fill('alex@tallyapp.com');
await page.getByLabel('Password', { exact: true }).fill('receipts2024');
await page.getByRole('button', { name: 'Sign Up' }).click();
await page.getByRole('heading', { name: 'Check Your Email' }).waitFor({ timeout: 8000 });
await page.getByText('alex@tallyapp.com').first().waitFor();
step('sign-up → verify email');

await page.getByLabel('Verification code').fill('000000');
await page.getByText("That code didn't work.").waitFor({ timeout: 6000 });
await shot('verify-error.png');
step('verify error state (000000)');
await page.getByLabel('Verification code').fill('482913');
await page.waitForURL('**/onboarding', { timeout: 8000 });
step('verify success → onboarding');

// Forgot password
await page.evaluate(() => {
  localStorage.removeItem('appfit:session');
});
await page.goto(base + '/forgot-password');
await page.getByRole('heading', { name: 'Forgot your password?' }).waitFor({ timeout: 8000 });
await page.getByLabel('Email Address').fill('error@appfit.io');
await page.getByRole('button', { name: 'Reset Password' }).click();
await page.getByText('Something went wrong. Please try again.').waitFor({ timeout: 6000 });
await page.getByRole('button', { name: 'Try Again' }).waitFor();
step('forgot password server error + Try Again');
await page.getByLabel('Email Address').fill('matt@tallyapp.com');
await page.getByRole('button', { name: 'Try Again' }).click();
await page.getByRole('heading', { name: 'Check your email' }).waitFor({ timeout: 6000 });
await page.getByText('Verification code sent!').waitFor();
await page.getByRole('link', { name: 'Back' }).click();
await page.getByRole('heading', { name: 'Forgot your password?' }).waitFor();
if ((await page.getByLabel('Email Address').inputValue()) !== 'matt@tallyapp.com')
  throw new Error('email should be kept when stepping back');
await page.getByRole('button', { name: 'Reset Password' }).click();
await page.getByRole('heading', { name: 'Check your email' }).waitFor({ timeout: 6000 });
step('code step; back arrow steps back with email kept');
await page.getByLabel('Verification code').fill('123456');
await page.getByRole('heading', { name: 'Create New Password' }).waitFor({ timeout: 6000 });
await page.getByLabel('Enter New Password', { exact: true }).fill('newpassword');
await page.getByLabel('Re-enter New Password').fill('newpassword');
await page.getByRole('button', { name: 'Reset Password' }).click();
await page.getByText('Add at least one symbol, like ! or #.').waitFor();
await page.getByLabel('Enter New Password', { exact: true }).fill('newpass!word');
await page.getByLabel('Re-enter New Password').fill('newpass!word');
await page.getByRole('button', { name: 'Reset Password' }).click();
await page.waitForURL('**/sign-in', { timeout: 8000 });
await page.getByText('Password updated.').waitFor();
step('new password validated and saved → sign in');

console.log(errors.length ? `console errors:\n  ${errors.join('\n  ')}` : 'no console errors');
await browser.close();
