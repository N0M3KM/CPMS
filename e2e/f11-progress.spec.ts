import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page, email: string, password: string, home: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: home })).toBeVisible();
}

async function readHomeCounts(page: Page) {
  // Earlier journeys write to the shared browser database. Compare with the existing scoped home API.
  const response = await page.request.get('/api/teams');
  expect(response.ok()).toBe(true);
  const { teams }: { teams: { name: string; progress: Record<string, number> }[] } = await response.json();
  return teams.map(({ name, progress }) => {
    const { notSubmitted, submitted, reviewed, overdue, closed } = progress;
    const counts = [notSubmitted!, submitted!, reviewed!, overdue!, closed!];
    return { name, counts: [...counts, counts.reduce((sum, count) => sum + count, 0)] };
  });
}

test('TEST-103 both roles can open Progress, read scoped totals and navigate to a team', async ({ page }) => {
  const progress = page.getByRole('link', { name: 'Progress', exact: true });
  const table = page.getByRole('table', { name: 'Milestone progress by team' });
  async function expectCounts(expected: Awaited<ReturnType<typeof readHomeCounts>>) {
    const totals = [0, 0, 0, 0, 0, 0];
    for (const { name, counts } of expected) {
      const teamRow = table.getByRole('row').filter({ has: page.getByRole('link', { name, exact: true }) });
      await expect(teamRow.getByRole('cell')).toHaveText(counts.map(String));
      counts.forEach((count, index) => { totals[index] = totals[index]! + count; });
    }
    const totalRow = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Totals', exact: true }) });
    await expect(totalRow.getByRole('cell')).toHaveText(totals.map(String));
  }

  await signIn(page, 'supervisor1@example.test', process.env.SEED_SUPERVISOR_PASSWORD ?? '', 'Supervisor home');
  const supervisorCounts = await readHomeCounts(page);
  await progress.focus();
  await page.keyboard.press('Enter');
  await expect(table.getByRole('link', { name: 'Team A', exact: true })).toBeVisible();
  await expect(table.getByRole('link', { name: 'Team B', exact: true })).toBeVisible();
  await expect(table.getByRole('link', { name: 'Team C', exact: true })).toHaveCount(0);
  await expectCounts(supervisorCounts);
  await table.getByRole('link', { name: 'Team B', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Team B', exact: true })).toBeVisible();
  await page.goBack();
  await expect(table).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

  await signIn(page, 'student.a1@example.test', process.env.SEED_STUDENT_PASSWORD ?? '', 'Student home');
  const studentCounts = await readHomeCounts(page);
  await progress.click();
  await expect(table.getByRole('link', { name: 'Team A', exact: true })).toBeVisible();
  await expect(table.getByRole('link')).toHaveCount(1);
  await expectCounts(studentCounts);
  await page.setViewportSize({ width: 360, height: 800 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('TEST-103 shows loading and retry, zero totals, and sign-in after session expiry', async ({ page }) => {
  await signIn(page, 'student.a1@example.test', process.env.SEED_STUDENT_PASSWORD ?? '', 'Student home');
  const url = '**/api/progress';
  let release!: () => void;
  const stalled = new Promise<void>(resolve => { release = resolve; });
  await page.route(url, async route => {
    await stalled;
    await route.fulfill({ status: 503, json: {} });
  }, { times: 1 });
  await page.getByRole('link', { name: 'Progress', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Loading…');
  release();
  await expect(page.getByRole('alert')).toHaveText('Could not load progress.');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('table')).toBeVisible();

  await page.route(url, route => route.fulfill({
    json: { teams: [], totals: { notSubmitted: 0, submitted: 0, reviewed: 0, overdue: 0, closed: 0, total: 0 } },
  }), { times: 1 });
  await page.reload();
  await expect(page.getByText('You have no assigned teams.')).toBeVisible();
  await expect(page.getByRole('row', { name: 'Totals 0 0 0 0 0 0' })).toBeVisible();

  await page.route(url, route => route.fulfill({ status: 401, json: {} }), { times: 1 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
