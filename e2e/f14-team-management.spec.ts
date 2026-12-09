import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}
const teamPath = '/teams/00000000-0000-4000-8000-000000000101';

test('TEST-115 Supervisor manages a team and Student access follows the roster', async ({ page, browser }) => {
  await signIn(page, 'supervisor1@example.test', process.env.SEED_SUPERVISOR_PASSWORD ?? '');
  await page.goto(teamPath);
  await page.getByLabel('Team name', { exact: true }).fill('Team B');
  await page.getByRole('button', { name: 'Save team name' }).click();
  await expect(page.getByRole('alert')).toContainText('already uses that name');
  await page.getByLabel('Team name', { exact: true }).fill('Team A Browser');
  await page.getByRole('button', { name: 'Save team name' }).click();
  await expect(page.getByRole('heading', { name: 'Team A Browser' })).toBeVisible();

  const student = await browser.newPage();
  try {
    await signIn(student, 'student.a2@example.test', process.env.SEED_STUDENT_PASSWORD ?? '');
    await student.goto(teamPath);
    await expect(student.getByRole('heading', { name: 'Team A Browser' })).toBeVisible();
    await expect(student.getByRole('heading', { name: 'Manage team' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Remove Student A2' }).click();
    await page.getByRole('button', { name: 'Confirm removal' }).click();
    await expect(page.getByRole('button', { name: 'Remove Student A2' })).toHaveCount(0);
    await student.reload();
    await expect(student.getByRole('alert')).toContainText('This page is unavailable.');

    await page.getByLabel('Find an unassigned student').fill('student.a2@example.test');
    await page.getByRole('button', { name: 'Find students' }).click();
    await page.getByRole('button', { name: 'Add Student A2' }).click();
    await expect(page.getByRole('button', { name: 'Remove Student A2' })).toBeVisible();
    await student.reload();
    await expect(student.getByRole('heading', { name: 'Team A Browser' })).toBeVisible();
    await page.getByLabel('Team name', { exact: true }).fill('Team A');
    await page.getByRole('button', { name: 'Save team name' }).click();
    await expect(page.getByRole('heading', { name: 'Team A', exact: true })).toBeVisible();
  } finally {
    await student.close();
  }
});
