// Loads the built client from a running Express server (CLIENT_DIST set) in Chrome and reports whether the
// production CSP blocked anything. Usage:
//   SEED_STUDENT_PASSWORD=... node tools/security/csp-browser-check.mjs http://localhost:3060
// The password comes from the environment and is never printed.
import { chromium } from '@playwright/test';

const base = (process.argv[2] ?? 'http://localhost:3060').replace(/\/$/, '');
const password = process.env.SEED_STUDENT_PASSWORD;
if (!password) throw new Error('Set SEED_STUDENT_PASSWORD');

const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'chrome' });
const page = await browser.newPage();
const violations = [];
page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text().slice(0, 200)); });
const response = await page.goto(`${base}/login`);
const headers = response.headers();
await page.getByRole('heading', { name: 'Sign in' }).waitFor();
const styles = await page.evaluate(() => ({
  bodyMargin: getComputedStyle(document.body).margin,
  cardRadius: getComputedStyle(document.querySelector('.card')).borderRadius,
  stylesheets: document.styleSheets.length,
}));
await page.getByLabel('Email').fill('student.a1@example.test');
await page.getByLabel('Password').fill(password);
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('heading', { name: 'Student home' }).waitFor();
await page.getByRole('link', { name: 'Prototype demo' }).click();
await page.getByRole('heading', { name: 'Milestone detail' }).waitFor();
console.log(JSON.stringify({
  page: `${base}/login`,
  csp: headers['content-security-policy'],
  permissionsPolicy: headers['permissions-policy'],
  ...styles,
  signInAndMilestonePage: 'ok',
  cspViolations: violations,
}, null, 2));
await browser.close();
process.exit(violations.length ? 1 : 0);
