import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}
const teamPath = '/teams/00000000-0000-4000-8000-000000000101';

// The Playwright global setup resets and seeds the guarded _test database before the suite.
// This test expects unset project fields and leaves its updates in that disposable database.
test('TEST-120 Student creates project details and Supervisor edits them', async ({ page, browser }) => {
  const description = 'A small team project for managing milestone work.';
  await signIn(page, 'student.a1@example.test', process.env.SEED_STUDENT_PASSWORD ?? '');
  await page.goto(teamPath);
  const name = page.getByLabel('Project Name', { exact: true });
  await expect(name).toHaveValue('');
  await name.fill('   ');
  await page.getByLabel('Project Description').fill(description);
  await page.getByRole('button', { name: 'Save project details' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter a project name and description.');
  await name.fill('CPMS browser project');
  await page.getByRole('button', { name: 'Save project details' }).click();
  await expect(page.getByText('Project details saved.')).toBeVisible();

  const supervisor = await browser.newPage();
  try {
    await signIn(supervisor, 'supervisor1@example.test', process.env.SEED_SUPERVISOR_PASSWORD ?? '');
    await supervisor.goto(teamPath);
    await expect(supervisor.getByLabel('Project Description')).toHaveValue(description);
    await supervisor.getByLabel('Project Name', { exact: true }).fill('Updated project by supervisor');
    await supervisor.getByRole('button', { name: 'Save project details' }).click();
    await expect(supervisor.getByText('Project details saved.')).toBeVisible();
    await page.reload();
    await expect(name).toHaveValue('Updated project by supervisor');
    await expect(page.getByLabel('Project Description')).toHaveValue(description);
  } finally {
    await supervisor.close();
  }
});
