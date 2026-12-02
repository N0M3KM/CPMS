import { expect, test, type Page } from '@playwright/test';
import { createTestPrisma } from '../server/tests/helpers/db.js';

async function signIn(page: Page, email: string, password: string, home: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: home })).toBeVisible();
}

test('TEST-101 creates a grace period and displays and persists work submitted during it', async ({ page }) => {
  const title = 'Grace period browser journey';
  await signIn(page, 'supervisor1@example.test', process.env.SEED_SUPERVISOR_PASSWORD ?? '', 'Supervisor home');
  await page.getByRole('link', { name: 'Team A', exact: true }).click();
  const creationDueAt = new Date(Date.now() + 60 * 60_000);
  const localDue = new Date(creationDueAt.getTime() - creationDueAt.getTimezoneOffset() * 60_000);
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Due date and time (local)').fill(localDue.toISOString().slice(0, 16));
  await page.getByLabel('Submission grace period').selectOption('30');
  await page.getByRole('button', { name: 'Create milestone' }).click();
  const link = page.getByRole('link', { name: title, exact: true });
  await expect(link).toBeVisible();
  const href = await link.getAttribute('href');
  const milestoneId = href?.split('/').at(-1);
  if (!href || !milestoneId) throw new Error('Created milestone link is missing its ID.');

  // Move only this fixture's due time into the past to enter grace without waiting in real time.
  const prisma = createTestPrisma(process.env.TEST_DATABASE_URL ?? '');
  const dueAt = new Date(Date.now() - 2 * 60_000);
  try {
    const stored = await prisma.milestone.findUniqueOrThrow({ where: { id: milestoneId } });
    expect(stored.gracePeriodMinutes).toBe(30);
    await prisma.milestone.update({ where: { id: milestoneId }, data: { dueAt } });
  } finally {
    await prisma.$disconnect();
  }

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await signIn(page, 'student.a1@example.test', process.env.SEED_STUDENT_PASSWORD ?? '', 'Student home');
  await page.goto(href);
  await expect(page.getByText(/^Due /).locator('time')).toHaveAttribute('datetime', dueAt.toISOString());
  await expect(page.getByText(/^Submissions close /).locator('time')).toHaveAttribute(
    'datetime', new Date(dueAt.getTime() + 30 * 60_000).toISOString(),
  );
  await page.getByLabel('Title', { exact: true }).fill('Work sent during grace');
  await page.getByLabel('Description', { exact: true }).fill('A complete milestone submission during the grace period.');
  await page.getByLabel('Link', { exact: true }).fill('https://example.test/team-a/grace');
  await page.getByRole('button', { name: 'Submit work' }).click();
  const submission = page.getByRole('heading', { name: 'Work sent during grace' });
  await expect(submission).toBeVisible();
  await page.reload();
  await expect(submission).toBeVisible();
  await expect(page.getByRole('form', { name: 'Send a new version' })).toBeVisible();
});
